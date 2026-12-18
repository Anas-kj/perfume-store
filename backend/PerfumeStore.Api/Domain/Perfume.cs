namespace PerfumeStore.Api.Domain;

public class Perfume
{
    public int Id { get; set; }
    public string Name { get; set; } = null!;
    public string Slug { get; set; } = null!;
    public int BrandId { get; set; }
    public Brand Brand { get; set; } = null!;
    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;
    public string? Description { get; set; }
    public decimal Price { get; set; }
    public int VolumeMl { get; set; }
    public Concentration Concentration { get; set; }
    public int StockQty { get; set; }
    public string? ImageUrl { get; set; }

    /// <summary>Soft-delete flag. Inactive perfumes stay queryable so historical
    /// <see cref="OrderItem"/> rows keep resolving to a real product.</summary>
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Review> Reviews { get; set; } = new List<Review>();
    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
}
