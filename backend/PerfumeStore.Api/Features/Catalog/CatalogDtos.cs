using System.ComponentModel.DataAnnotations;

namespace PerfumeStore.Api.Features.Catalog;

// ---------- Brand ----------

public class BrandDto
{
    public int Id { get; init; }
    public string Name { get; init; } = null!;
    public string Slug { get; init; } = null!;
    public string? Country { get; init; }
    public string? LogoUrl { get; init; }
    public string? Description { get; init; }
    public int PerfumeCount { get; init; }
}

public class BrandRequest
{
    [Required(ErrorMessage = "Brand name is required.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Name must be 2-100 characters.")]
    public string Name { get; set; } = null!;

    [StringLength(80)]
    public string? Country { get; set; }

    [StringLength(500)]
    [RegularExpression(@"^(https?://|/)\S+$",
        ErrorMessage = "Logo URL must start with http://, https:// or /.")]
    public string? LogoUrl { get; set; }

    [StringLength(1000)]
    public string? Description { get; set; }
}

// ---------- Category ----------

public class CategoryDto
{
    public int Id { get; init; }
    public string Name { get; init; } = null!;
    public string Slug { get; init; } = null!;
    public string? Description { get; init; }
    public int PerfumeCount { get; init; }
}

public class CategoryRequest
{
    [Required(ErrorMessage = "Category name is required.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Name must be 2-100 characters.")]
    public string Name { get; set; } = null!;

    [StringLength(1000)]
    public string? Description { get; set; }
}

// ---------- Perfume ----------

public class PerfumeListItemDto
{
    public int Id { get; init; }
    public string Name { get; init; } = null!;
    public string Slug { get; init; } = null!;
    public string BrandName { get; init; } = null!;
    public int BrandId { get; init; }
    public string CategoryName { get; init; } = null!;
    public int CategoryId { get; init; }
    public decimal Price { get; init; }
    public int VolumeMl { get; init; }
    public string Concentration { get; init; } = null!;
    public int StockQty { get; init; }
    public string? ImageUrl { get; init; }
    public bool IsActive { get; init; }
    public double AverageRating { get; init; }
    public int ReviewCount { get; init; }
}

public class PerfumeDetailDto : PerfumeListItemDto
{
    public string? Description { get; init; }
    public string? BrandCountry { get; init; }
    public DateTime CreatedAt { get; init; }
}

public class PerfumeRequest
{
    [Required(ErrorMessage = "Perfume name is required.")]
    [StringLength(150, MinimumLength = 2, ErrorMessage = "Name must be 2-150 characters.")]
    public string Name { get; set; } = null!;

    [Range(1, int.MaxValue, ErrorMessage = "Select a brand.")]
    public int BrandId { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Select a category.")]
    public int CategoryId { get; set; }

    [StringLength(2000)]
    public string? Description { get; set; }

    [Range(0.01, 100000, ErrorMessage = "Price must be between 0.01 and 100,000.")]
    public decimal Price { get; set; }

    [Range(1, 1000, ErrorMessage = "Volume must be between 1ml and 1000ml.")]
    public int VolumeMl { get; set; }

    [Required(ErrorMessage = "Concentration is required.")]
    public string Concentration { get; set; } = null!;

    [Range(0, 100000, ErrorMessage = "Stock cannot be negative.")]
    public int StockQty { get; set; }

    [StringLength(500)]
    [RegularExpression(@"^(https?://|/)\S+$",
        ErrorMessage = "Image URL must start with http://, https:// or /.")]
    public string? ImageUrl { get; set; }

    public bool IsActive { get; set; } = true;
}

public class PerfumeQuery
{
    public string? Q { get; set; }
    public int? BrandId { get; set; }
    public int? CategoryId { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    public string? Concentration { get; set; }

    /// <summary>newest | price_asc | price_desc | rating | name</summary>
    public string? Sort { get; set; }

    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 12;

    /// <summary>Admin-only: include soft-deleted perfumes.</summary>
    public bool IncludeInactive { get; set; }
}
