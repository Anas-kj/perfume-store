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
[Route("api/categories")]
public class CategoriesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<CategoryDto>>> GetAll(CancellationToken ct)
        => Ok(await db.Categories.AsNoTracking().OrderBy(c => c.Name)
            .Select(Projection).ToListAsync(ct));

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<CategoryDto>> GetById(int id, CancellationToken ct)
        => Ok(await db.Categories.AsNoTracking().Where(c => c.Id == id)
                .Select(Projection).FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException($"Category {id} was not found."));

    [HttpPost]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<CategoryDto>> Create(
        CategoryRequest request, CancellationToken ct)
    {
        var slug = Slugger.Slugify(request.Name);
        await EnsureSlugIsFreeAsync(slug, null, ct);

        var category = new Category
        {
            Name = request.Name.Trim(),
            Slug = slug,
            Description = request.Description?.Trim()
        };

        db.Categories.Add(category);
        await db.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(GetById), new { id = category.Id },
            await ReloadAsync(category.Id, ct));
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<CategoryDto>> Update(
        int id, CategoryRequest request, CancellationToken ct)
    {
        var category = await db.Categories.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException($"Category {id} was not found.");

        var slug = Slugger.Slugify(request.Name);
        await EnsureSlugIsFreeAsync(slug, id, ct);

        category.Name = request.Name.Trim();
        category.Slug = slug;
        category.Description = request.Description?.Trim();

        await db.SaveChangesAsync(ct);
        return Ok(await ReloadAsync(id, ct));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var category = await db.Categories.Include(c => c.Perfumes)
            .FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException($"Category {id} was not found.");

        if (category.Perfumes.Count > 0)
        {
            throw new ConflictException(
                $"'{category.Name}' still has {category.Perfumes.Count} perfume(s). " +
                "Reassign or remove them before deleting this category.");
        }

        db.Categories.Remove(category);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private async Task EnsureSlugIsFreeAsync(string slug, int? excludeId, CancellationToken ct)
    {
        var taken = await db.Categories
            .AnyAsync(c => c.Slug == slug && (excludeId == null || c.Id != excludeId), ct);

        if (taken)
            throw new ConflictException("A category with that name already exists.")
            {
                Errors = new Dictionary<string, string[]>
                {
                    ["name"] = ["A category with that name already exists."]
                }
            };
    }

    private async Task<CategoryDto> ReloadAsync(int id, CancellationToken ct)
        => await db.Categories.AsNoTracking().Where(c => c.Id == id)
            .Select(Projection).FirstAsync(ct);

    // Expression (not a method) so EF Core can translate it into SQL.
    private static readonly Expression<Func<Category, CategoryDto>> Projection = c => new CategoryDto
    {
        Id = c.Id,
        Name = c.Name,
        Slug = c.Slug,
        Description = c.Description,
        PerfumeCount = c.Perfumes.Count
    };
}
