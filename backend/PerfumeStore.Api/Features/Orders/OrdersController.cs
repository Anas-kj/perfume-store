using System.Linq.Expressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PerfumeStore.Api.Common.Auth;
using PerfumeStore.Api.Common.Errors;
using PerfumeStore.Api.Common.Paging;
using PerfumeStore.Api.Data;
using PerfumeStore.Api.Domain;

namespace PerfumeStore.Api.Features.Orders;

[ApiController]
[Route("api/orders")]
[Authorize]
public class OrdersController(
    AppDbContext db,
    OrderService orders,
    ICurrentUser currentUser) : ControllerBase
{
    [HttpPost]
    public async Task<ActionResult<OrderDetailDto>> Checkout(
        CheckoutRequest request, CancellationToken ct)
    {
        var orderId = await orders.CheckoutAsync(currentUser.RequireId(), request, ct);
        var order = await LoadDetailAsync(orderId, ct);

        return CreatedAtAction(nameof(GetById), new { id = orderId }, order);
    }

    /// <summary>The signed-in customer's own orders.</summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<OrderSummaryDto>>> GetMine(CancellationToken ct)
    {
        var userId = currentUser.RequireId();

        return Ok(await db.Orders.AsNoTracking()
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.PlacedAt)
            .Select(SummaryProjection)
            .ToListAsync(ct));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderDetailDto>> GetById(int id, CancellationToken ct)
    {
        var order = await LoadDetailAsync(id, ct);

        // A customer may only read their own order; an admin may read any.
        var ownerId = await db.Orders.AsNoTracking()
            .Where(o => o.Id == id).Select(o => o.UserId).FirstAsync(ct);

        if (ownerId != currentUser.RequireId() && !currentUser.IsAdmin)
            throw new ForbiddenException("That order does not belong to you.");

        return Ok(order);
    }

    [HttpGet("all")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<PagedResult<OrderSummaryDto>>> GetAll(
        [FromQuery] string? status,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        var q = db.Orders.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(status))
        {
            if (!Enum.TryParse<OrderStatus>(status, true, out var parsed))
                throw new DomainValidationException("status", "Unknown order status.");

            q = q.Where(o => o.Status == parsed);
        }

        return Ok(await q.OrderByDescending(o => o.PlacedAt)
            .Select(SummaryProjection)
            .ToPagedResultAsync(page, pageSize, ct));
    }

    [HttpPut("{id:int}/status")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<OrderDetailDto>> UpdateStatus(
        int id, UpdateOrderStatusRequest request, CancellationToken ct)
    {
        if (!Enum.TryParse<OrderStatus>(request.Status, true, out var status))
        {
            throw new DomainValidationException("status",
                $"Status must be one of: {string.Join(", ", Enum.GetNames<OrderStatus>())}.");
        }

        await orders.UpdateStatusAsync(id, status, ct);
        return Ok(await LoadDetailAsync(id, ct));
    }

    private async Task<OrderDetailDto> LoadDetailAsync(int id, CancellationToken ct)
        => await db.Orders.AsNoTracking().Where(o => o.Id == id)
                .Select(DetailProjection).FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException($"Order {id} was not found.");

    private static readonly Expression<Func<Order, OrderSummaryDto>> SummaryProjection =
        o => new OrderSummaryDto
        {
            Id = o.Id,
            OrderNumber = o.OrderNumber,
            Status = o.Status.ToString(),
            Total = o.Total,
            ItemCount = o.Items.Sum(i => i.Quantity),
            PlacedAt = o.PlacedAt,
            CustomerName = o.User.FullName,
            CustomerEmail = o.User.Email
        };

    private static readonly Expression<Func<Order, OrderDetailDto>> DetailProjection =
        o => new OrderDetailDto
        {
            Id = o.Id,
            OrderNumber = o.OrderNumber,
            Status = o.Status.ToString(),
            Subtotal = o.Subtotal,
            ShippingFee = o.ShippingFee,
            Total = o.Total,
            ShippingAddress = o.ShippingAddress,
            ItemCount = o.Items.Sum(i => i.Quantity),
            PlacedAt = o.PlacedAt,
            CustomerName = o.User.FullName,
            CustomerEmail = o.User.Email,
            Items = o.Items.Select(i => new OrderItemDto
            {
                Id = i.Id,
                PerfumeId = i.PerfumeId,
                PerfumeName = i.Perfume.Name,
                PerfumeSlug = i.Perfume.Slug,
                BrandName = i.Perfume.Brand.Name,
                ImageUrl = i.Perfume.ImageUrl,
                UnitPrice = i.UnitPrice,
                Quantity = i.Quantity,
                LineTotal = i.UnitPrice * i.Quantity
            }).ToList()
        };
}
