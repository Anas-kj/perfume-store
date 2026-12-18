using System.ComponentModel.DataAnnotations;
using System.Linq.Expressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PerfumeStore.Api.Common.Auth;
using PerfumeStore.Api.Common.Errors;
using PerfumeStore.Api.Data;
using PerfumeStore.Api.Domain;

namespace PerfumeStore.Api.Features.Wishlist;

public class WishlistItemDto
{
    public int Id { get; init; }
    public int PerfumeId { get; init; }
    public string PerfumeName { get; init; } = null!;
    public string PerfumeSlug { get; init; } = null!;
    public string BrandName { get; init; } = null!;
    public string? ImageUrl { get; init; }
    public decimal Price { get; init; }
    public int StockQty { get; init; }
    public DateTime CreatedAt { get; init; }
}

public class AddWishlistItemRequest
{
    [Range(1, int.MaxValue, ErrorMessage = "Select a perfume.")]
    public int PerfumeId { get; set; }
}

[ApiController]
[Route("api/wishlist")]
[Authorize]
public class WishlistController(AppDbContext db, ICurrentUser currentUser) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<WishlistItemDto>>> Get(CancellationToken ct)
        => Ok(await db.WishlistItems.AsNoTracking()
            .Where(w => w.UserId == currentUser.RequireId())
            .OrderByDescending(w => w.CreatedAt)
            .Select(Projection)
            .ToListAsync(ct));

    [HttpPost]
    public async Task<ActionResult<WishlistItemDto>> Add(
        AddWishlistItemRequest request, CancellationToken ct)
    {
        var userId = currentUser.RequireId();

        if (!await db.Perfumes.AnyAsync(p => p.Id == request.PerfumeId && p.IsActive, ct))
            throw new NotFoundException("That perfume is no longer available.");

        if (await db.WishlistItems
                .AnyAsync(w => w.UserId == userId && w.PerfumeId == request.PerfumeId, ct))
        {
            throw new ConflictException("That perfume is already in your wishlist.");
        }

        var item = new WishlistItem { UserId = userId, PerfumeId = request.PerfumeId };
        db.WishlistItems.Add(item);
        await db.SaveChangesAsync(ct);

        return Ok(await db.WishlistItems.AsNoTracking()
            .Where(w => w.Id == item.Id).Select(Projection).FirstAsync(ct));
    }

    [HttpDelete("{perfumeId:int}")]
    public async Task<IActionResult> Remove(int perfumeId, CancellationToken ct)
    {
        var userId = currentUser.RequireId();

        var item = await db.WishlistItems
            .FirstOrDefaultAsync(w => w.UserId == userId && w.PerfumeId == perfumeId, ct)
            ?? throw new NotFoundException("That perfume is not in your wishlist.");

        db.WishlistItems.Remove(item);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private static readonly Expression<Func<WishlistItem, WishlistItemDto>> Projection =
        w => new WishlistItemDto
        {
            Id = w.Id,
            PerfumeId = w.PerfumeId,
            PerfumeName = w.Perfume.Name,
            PerfumeSlug = w.Perfume.Slug,
            BrandName = w.Perfume.Brand.Name,
            ImageUrl = w.Perfume.ImageUrl,
            Price = w.Perfume.Price,
            StockQty = w.Perfume.StockQty,
            CreatedAt = w.CreatedAt
        };
}
