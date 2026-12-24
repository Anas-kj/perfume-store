using System.ComponentModel.DataAnnotations;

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
