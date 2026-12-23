using System.ComponentModel.DataAnnotations;
using System.Data;
using System.Linq.Expressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PerfumeStore.Api.Common.Auth;
using PerfumeStore.Api.Common.Errors;
using PerfumeStore.Api.Data;
using PerfumeStore.Api.Domain;

namespace PerfumeStore.Api.Features.Cart;

public class CartItemDto
{
    public int Id { get; init; }
    public int PerfumeId { get; init; }
    public string PerfumeName { get; init; } = null!;
    public string PerfumeSlug { get; init; } = null!;
    public string BrandName { get; init; } = null!;
    public string? ImageUrl { get; init; }
    public decimal UnitPrice { get; init; }
    public int VolumeMl { get; init; }
    public int Quantity { get; init; }
    public int StockQty { get; init; }
    public decimal LineTotal { get; init; }
}

public class CartDto
{
    public IReadOnlyList<CartItemDto> Items { get; init; } = [];
    public int TotalQuantity { get; init; }
    public decimal Subtotal { get; init; }
}

public class AddCartItemRequest
{
    [Range(1, int.MaxValue, ErrorMessage = "Select a perfume.")]
    public int PerfumeId { get; set; }

    [Range(1, 50, ErrorMessage = "Quantity must be between 1 and 50.")]
    public int Quantity { get; set; } = 1;
}

public class UpdateCartItemRequest
{
    [Range(1, 50, ErrorMessage = "Quantity must be between 1 and 50.")]
    public int Quantity { get; set; }
}

[ApiController]
[Route("api/cart")]
[Authorize]
public class CartController(AppDbContext db, ICurrentUser currentUser) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<CartDto>> Get(CancellationToken ct)
        => Ok(await BuildCartAsync(currentUser.RequireId(), ct));

    [HttpPost("items")]
    public async Task<ActionResult<CartDto>> AddItem(
        AddCartItemRequest request, CancellationToken ct)
    {
        var userId = currentUser.RequireId();
        await using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable, ct);
        await AddToCartAsync(userId, request.PerfumeId, request.Quantity, ct);
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return Ok(await BuildCartAsync(userId, ct));
    }

    [HttpPost("from-wishlist/{perfumeId:int}")]
    public async Task<ActionResult<CartDto>> MoveFromWishlist(int perfumeId, CancellationToken ct)
    {
        var userId = currentUser.RequireId();
        await using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable, ct);
        var item = await db.WishlistItems
            .FirstOrDefaultAsync(w => w.UserId == userId && w.PerfumeId == perfumeId, ct)
            ?? throw new NotFoundException("That perfume is not in your wishlist.");

        await AddToCartAsync(userId, perfumeId, 1, ct);
        db.WishlistItems.Remove(item);
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return Ok(await BuildCartAsync(userId, ct));
    }

    private async Task AddToCartAsync(int userId, int perfumeId, int quantity, CancellationToken ct)
    {
        var perfume = await db.Perfumes
            .FirstOrDefaultAsync(p => p.Id == perfumeId && p.IsActive, ct)
            ?? throw new NotFoundException("That perfume is no longer available.");

        var existing = await db.CartItems
            .FirstOrDefaultAsync(c => c.UserId == userId && c.PerfumeId == perfume.Id, ct);

        // Adding an item already in the cart increases its quantity rather than
        // violating the unique (UserId, PerfumeId) index.
        var newQuantity = (existing?.Quantity ?? 0) + quantity;
        EnsureStock(perfume, newQuantity);

        if (existing is null)
        {
            db.CartItems.Add(new CartItem
            {
                UserId = userId,
                PerfumeId = perfume.Id,
                Quantity = newQuantity
            });
        }
        else
        {
            existing.Quantity = newQuantity;
        }
    }

    [HttpPut("items/{id:int}")]
    public async Task<ActionResult<CartDto>> UpdateItem(
        int id, UpdateCartItemRequest request, CancellationToken ct)
    {
        var userId = currentUser.RequireId();

        var item = await db.CartItems.Include(c => c.Perfume)
            .FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException($"Cart item {id} was not found.");

        if (item.UserId != userId)
            throw new ForbiddenException("That cart item does not belong to you.");

        EnsureStock(item.Perfume, request.Quantity);

        item.Quantity = request.Quantity;
        await db.SaveChangesAsync(ct);

        return Ok(await BuildCartAsync(userId, ct));
    }

    [HttpDelete("items/{id:int}")]
    public async Task<ActionResult<CartDto>> RemoveItem(int id, CancellationToken ct)
    {
        var userId = currentUser.RequireId();

        var item = await db.CartItems.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException($"Cart item {id} was not found.");

        if (item.UserId != userId)
            throw new ForbiddenException("That cart item does not belong to you.");

        db.CartItems.Remove(item);
        await db.SaveChangesAsync(ct);

        return Ok(await BuildCartAsync(userId, ct));
    }

    [HttpDelete]
    public async Task<ActionResult<CartDto>> Clear(CancellationToken ct)
    {
        var userId = currentUser.RequireId();
        var items = await db.CartItems.Where(c => c.UserId == userId).ToListAsync(ct);

        db.CartItems.RemoveRange(items);
        await db.SaveChangesAsync(ct);

        return Ok(await BuildCartAsync(userId, ct));
    }

    private static void EnsureStock(Perfume perfume, int requestedQuantity)
    {
        if (requestedQuantity > perfume.StockQty)
        {
            throw new DomainValidationException("quantity",
                perfume.StockQty == 0
                    ? $"{perfume.Name} is out of stock."
                    : $"Only {perfume.StockQty} of {perfume.Name} left in stock.");
        }
    }

    private async Task<CartDto> BuildCartAsync(int userId, CancellationToken ct)
    {
        var items = await db.CartItems.AsNoTracking()
            .Where(c => c.UserId == userId)
            .OrderBy(c => c.Id)
            .Select(Projection)
            .ToListAsync(ct);

        return new CartDto
        {
            Items = items,
            TotalQuantity = items.Sum(i => i.Quantity),
            Subtotal = items.Sum(i => i.LineTotal)
        };
    }

    private static readonly Expression<Func<CartItem, CartItemDto>> Projection =
        c => new CartItemDto
        {
            Id = c.Id,
            PerfumeId = c.PerfumeId,
            PerfumeName = c.Perfume.Name,
            PerfumeSlug = c.Perfume.Slug,
            BrandName = c.Perfume.Brand.Name,
            ImageUrl = c.Perfume.ImageUrl,
            UnitPrice = c.Perfume.Price,
            VolumeMl = c.Perfume.VolumeMl,
            Quantity = c.Quantity,
            StockQty = c.Perfume.StockQty,
            LineTotal = c.Perfume.Price * c.Quantity
        };
}
