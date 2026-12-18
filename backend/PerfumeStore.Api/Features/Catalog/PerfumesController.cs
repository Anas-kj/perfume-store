using System.Linq.Expressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PerfumeStore.Api.Common;
using PerfumeStore.Api.Common.Errors;
using PerfumeStore.Api.Common.Paging;
using PerfumeStore.Api.Data;
using PerfumeStore.Api.Domain;

namespace PerfumeStore.Api.Features.Catalog;

[ApiController]
[Route("api/perfumes")]
public class PerfumesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<PagedResult<PerfumeListItemDto>>> Search(
        [FromQuery] PerfumeQuery query, CancellationToken ct)
    {
        var q = db.Perfumes.AsNoTracking().AsQueryable();

        // Soft-deleted perfumes are hidden from the storefront. Only an admin may ask
        // for them, so the flag is ignored for everyone else rather than trusted.
        var isAdmin = User.IsInRole(nameof(UserRole.Admin));
        if (!(query.IncludeInactive && isAdmin))
            q = q.Where(p => p.IsActive);

        if (!string.IsNullOrWhiteSpace(query.Q))
        {
            var term = query.Q.Trim();
            q = q.Where(p =>
                EF.Functions.Like(p.Name, $"%{term}%") ||
                EF.Functions.Like(p.Brand.Name, $"%{term}%") ||
                EF.Functions.Like(p.Category.Name, $"%{term}%"));
        }

        if (query.BrandId is > 0) q = q.Where(p => p.BrandId == query.BrandId);
        if (query.CategoryId is > 0) q = q.Where(p => p.CategoryId == query.CategoryId);
        if (query.MinPrice is > 0) q = q.Where(p => p.Price >= query.MinPrice);
        if (query.MaxPrice is > 0) q = q.Where(p => p.Price <= query.MaxPrice);

        if (!string.IsNullOrWhiteSpace(query.Concentration)
            && Enum.TryParse<Concentration>(query.Concentration, true, out var conc))
        {
            q = q.Where(p => p.Concentration == conc);
        }

        q = query.Sort switch
        {
            "price_asc" => q.OrderBy(p => p.Price).ThenBy(p => p.Id),
            "price_desc" => q.OrderByDescending(p => p.Price).ThenBy(p => p.Id),
            "name" => q.OrderBy(p => p.Name).ThenBy(p => p.Id),
            "rating" => q
                .OrderByDescending(p => p.Reviews.Any() ? p.Reviews.Average(r => r.Rating) : 0)
                .ThenBy(p => p.Id),
            _ => q.OrderByDescending(p => p.CreatedAt).ThenBy(p => p.Id)
        };

        return Ok(await q.Select(ListProjection)
            .ToPagedResultAsync(query.Page, query.PageSize, ct));
    }

    [HttpGet("{slug}")]
    [AllowAnonymous]
    public async Task<ActionResult<PerfumeDetailDto>> GetBySlug(string slug, CancellationToken ct)
        => Ok(await db.Perfumes.AsNoTracking().Where(p => p.Slug == slug)
                .Select(DetailProjection).FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException($"No perfume found at '{slug}'."));

    [HttpGet("by-id/{id:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<PerfumeDetailDto>> GetById(int id, CancellationToken ct)
        => Ok(await db.Perfumes.AsNoTracking().Where(p => p.Id == id)
                .Select(DetailProjection).FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException($"Perfume {id} was not found."));

    [HttpPost]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<PerfumeDetailDto>> Create(
        PerfumeRequest request, CancellationToken ct)
    {
        var concentration = ParseConcentration(request.Concentration);
        await EnsureReferencesExistAsync(request, ct);

        var slug = await UniqueSlugAsync(request.Name, null, ct);

        var perfume = new Perfume
        {
            Name = request.Name.Trim(),
            Slug = slug,
            BrandId = request.BrandId,
            CategoryId = request.CategoryId,
            Description = request.Description?.Trim(),
            Price = request.Price,
            VolumeMl = request.VolumeMl,
            Concentration = concentration,
            StockQty = request.StockQty,
            ImageUrl = request.ImageUrl?.Trim(),
            IsActive = request.IsActive
        };

        db.Perfumes.Add(perfume);
        await db.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(GetById), new { id = perfume.Id },
            await ReloadAsync(perfume.Id, ct));
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<PerfumeDetailDto>> Update(
        int id, PerfumeRequest request, CancellationToken ct)
    {
        var perfume = await db.Perfumes.FirstOrDefaultAsync(p => p.Id == id, ct)
            ?? throw new NotFoundException($"Perfume {id} was not found.");

        var concentration = ParseConcentration(request.Concentration);
        await EnsureReferencesExistAsync(request, ct);

        perfume.Name = request.Name.Trim();
        perfume.Slug = await UniqueSlugAsync(request.Name, id, ct);
        perfume.BrandId = request.BrandId;
        perfume.CategoryId = request.CategoryId;
        perfume.Description = request.Description?.Trim();
        perfume.Price = request.Price;
        perfume.VolumeMl = request.VolumeMl;
        perfume.Concentration = concentration;
        perfume.StockQty = request.StockQty;
        perfume.ImageUrl = request.ImageUrl?.Trim();
        perfume.IsActive = request.IsActive;

        await db.SaveChangesAsync(ct);
        return Ok(await ReloadAsync(id, ct));
    }

    /// <summary>
    /// Soft delete. Existing <see cref="OrderItem"/> rows reference this perfume, so the row
    /// is deactivated rather than removed and order history stays intact.
    /// </summary>
    [HttpDelete("{id:int}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var perfume = await db.Perfumes.FirstOrDefaultAsync(p => p.Id == id, ct)
            ?? throw new NotFoundException($"Perfume {id} was not found.");

        perfume.IsActive = false;

        // Drop it from everyone's cart so nobody checks out a discontinued product.
        var staleCartItems = await db.CartItems.Where(c => c.PerfumeId == id).ToListAsync(ct);
        db.CartItems.RemoveRange(staleCartItems);

        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private static Concentration ParseConcentration(string value)
        => Enum.TryParse<Concentration>(value, ignoreCase: true, out var parsed)
            ? parsed
            : throw new DomainValidationException("concentration",
                $"Concentration must be one of: {string.Join(", ", Enum.GetNames<Concentration>())}.");

    private async Task EnsureReferencesExistAsync(PerfumeRequest request, CancellationToken ct)
    {
        if (!await db.Brands.AnyAsync(b => b.Id == request.BrandId, ct))
            throw new DomainValidationException("brandId", "That brand does not exist.");

        if (!await db.Categories.AnyAsync(c => c.Id == request.CategoryId, ct))
            throw new DomainValidationException("categoryId", "That category does not exist.");
    }

    /// <summary>Two perfumes may legitimately share a name across brands, so a numeric
    /// suffix is appended rather than rejecting the request.</summary>
    private async Task<string> UniqueSlugAsync(string name, int? excludeId, CancellationToken ct)
    {
        var baseSlug = Slugger.Slugify(name);
        var slug = baseSlug;
        var suffix = 2;

        while (await db.Perfumes.AnyAsync(
                   p => p.Slug == slug && (excludeId == null || p.Id != excludeId), ct))
        {
            slug = $"{baseSlug}-{suffix++}";
        }

        return slug;
    }

    private async Task<PerfumeDetailDto> ReloadAsync(int id, CancellationToken ct)
        => await db.Perfumes.AsNoTracking().Where(p => p.Id == id)
            .Select(DetailProjection).FirstAsync(ct);

    private static readonly Expression<Func<Perfume, PerfumeListItemDto>> ListProjection =
        p => new PerfumeListItemDto
        {
            Id = p.Id,
            Name = p.Name,
            Slug = p.Slug,
            BrandId = p.BrandId,
            BrandName = p.Brand.Name,
            CategoryId = p.CategoryId,
            CategoryName = p.Category.Name,
            Price = p.Price,
            VolumeMl = p.VolumeMl,
            Concentration = p.Concentration.ToString(),
            StockQty = p.StockQty,
            ImageUrl = p.ImageUrl,
            IsActive = p.IsActive,
            AverageRating = p.Reviews.Any() ? p.Reviews.Average(r => r.Rating) : 0,
            ReviewCount = p.Reviews.Count
        };

    private static readonly Expression<Func<Perfume, PerfumeDetailDto>> DetailProjection =
        p => new PerfumeDetailDto
        {
            Id = p.Id,
            Name = p.Name,
            Slug = p.Slug,
            BrandId = p.BrandId,
            BrandName = p.Brand.Name,
            BrandCountry = p.Brand.Country,
            CategoryId = p.CategoryId,
            CategoryName = p.Category.Name,
            Description = p.Description,
            Price = p.Price,
            VolumeMl = p.VolumeMl,
            Concentration = p.Concentration.ToString(),
            StockQty = p.StockQty,
            ImageUrl = p.ImageUrl,
            IsActive = p.IsActive,
            CreatedAt = p.CreatedAt,
            AverageRating = p.Reviews.Any() ? p.Reviews.Average(r => r.Rating) : 0,
            ReviewCount = p.Reviews.Count
        };
}
