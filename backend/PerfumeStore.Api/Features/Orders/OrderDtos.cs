using System.ComponentModel.DataAnnotations;

namespace PerfumeStore.Api.Features.Orders;

public class OrderItemDto
{
    public int Id { get; init; }
    public int PerfumeId { get; init; }
    public string PerfumeName { get; init; } = null!;
    public string PerfumeSlug { get; init; } = null!;
    public string BrandName { get; init; } = null!;
    public string? ImageUrl { get; init; }
    public decimal UnitPrice { get; init; }
    public int Quantity { get; init; }
    public decimal LineTotal { get; init; }
}

public class OrderSummaryDto
{
    public int Id { get; init; }
    public string OrderNumber { get; init; } = null!;
    public string Status { get; init; } = null!;
    public decimal Total { get; init; }
    public int ItemCount { get; init; }
    public DateTime PlacedAt { get; init; }
    public string CustomerName { get; init; } = null!;
    public string CustomerEmail { get; init; } = null!;
}

public class OrderDetailDto : OrderSummaryDto
{
    public decimal Subtotal { get; init; }
    public decimal ShippingFee { get; init; }
    public string ShippingAddress { get; init; } = null!;
    public IReadOnlyList<OrderItemDto> Items { get; init; } = [];
}

public class CheckoutRequest
{
    [Required(ErrorMessage = "A shipping address is required.")]
    [StringLength(500, MinimumLength = 10,
        ErrorMessage = "Shipping address must be 10-500 characters.")]
    public string ShippingAddress { get; set; } = null!;
}

public class UpdateOrderStatusRequest
{
    [Required(ErrorMessage = "Status is required.")]
    public string Status { get; set; } = null!;
}
