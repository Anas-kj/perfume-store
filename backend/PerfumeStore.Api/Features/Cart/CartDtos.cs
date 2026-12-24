using System.ComponentModel.DataAnnotations;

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
