using System.Linq.Expressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PerfumeStore.Api.Common;
using PerfumeStore.Api.Common.Errors;
using PerfumeStore.Api.Data;
using PerfumeStore.Api.Domain;

namespace PerfumeStore.Api.Features.Catalog;

[ApiController]
[Route("api/brands")]
public class BrandsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<BrandDto>>> GetAll(CancellationToken ct)
        => Ok(await db.Brands.AsNoTracking().OrderBy(b => b.Name)
            .Select(Projection).ToListAsync(ct));

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<BrandDto>> GetById(int id, CancellationToken ct)
        => Ok(await db.Brands.AsNoTracking().Where(b => b.Id == id)
                .Select(Projection).FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException($"Brand {id} was not found."));

    [HttpPost]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<BrandDto>> Create(BrandRequest request, CancellationToken ct)
    {
        var slug = Slugger.Slugify(request.Name);
        await EnsureSlugIsFreeAsync(slug, null, ct);

        var brand = new Brand
        {
            Name = request.Name.Trim(),
            Slug = slug,
            Country = request.Country?.Trim(),
            LogoUrl = request.LogoUrl?.Trim(),
            Description = request.Description?.Trim()
        };

        db.Brands.Add(brand);
        await db.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(GetById), new { id = brand.Id },
            await ReloadAsync(brand.Id, ct));
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<BrandDto>> Update(
        int id, BrandRequest request, CancellationToken ct)
    {
        var brand = await db.Brands.FirstOrDefaultAsync(b => b.Id == id, ct)
            ?? throw new NotFoundException($"Brand {id} was not found.");

        var slug = Slugger.Slugify(request.Name);
        await EnsureSlugIsFreeAsync(slug, id, ct);

        brand.Name = request.Name.Trim();
        brand.Slug = slug;
        brand.Country = request.Country?.Trim();
        brand.LogoUrl = request.LogoUrl?.Trim();
        brand.Description = request.Description?.Trim();

        await db.SaveChangesAsync(ct);
        return Ok(await ReloadAsync(id, ct));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var brand = await db.Brands.Include(b => b.Perfumes)
            .FirstOrDefaultAsync(b => b.Id == id, ct)
            ?? throw new NotFoundException($"Brand {id} was not found.");

        if (brand.Perfumes.Count > 0)
        {
            throw new ConflictException(
                $"'{brand.Name}' still has {brand.Perfumes.Count} perfume(s). " +
                "Reassign or remove them before deleting this brand.");
        }

        db.Brands.Remove(brand);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private async Task EnsureSlugIsFreeAsync(string slug, int? excludeId, CancellationToken ct)
    {
        var taken = await db.Brands
            .AnyAsync(b => b.Slug == slug && (excludeId == null || b.Id != excludeId), ct);

        if (taken)
            throw new ConflictException("A brand with that name already exists.")
            {
                Errors = new Dictionary<string, string[]>
                {
                    ["name"] = ["A brand with that name already exists."]
                }
            };
    }

    private async Task<BrandDto> ReloadAsync(int id, CancellationToken ct)
        => await db.Brands.AsNoTracking().Where(b => b.Id == id)
            .Select(Projection).FirstAsync(ct);

    // Expression (not a method) so EF Core can translate it into SQL.
    private static readonly Expression<Func<Brand, BrandDto>> Projection = b => new BrandDto
    {
        Id = b.Id,
        Name = b.Name,
        Slug = b.Slug,
        Country = b.Country,
        LogoUrl = b.LogoUrl,
        Description = b.Description,
        PerfumeCount = b.Perfumes.Count
    };
}
