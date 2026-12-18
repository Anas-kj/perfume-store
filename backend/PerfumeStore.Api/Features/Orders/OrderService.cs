using Microsoft.EntityFrameworkCore;
using PerfumeStore.Api.Common.Errors;
using PerfumeStore.Api.Data;
using PerfumeStore.Api.Domain;

namespace PerfumeStore.Api.Features.Orders;

/// <summary>
/// Checkout and order-status rules. Kept out of the controller so the money-handling
/// logic (totals, stock decrement) can be unit tested directly.
/// </summary>
public class OrderService(AppDbContext db)
{
    public const decimal FreeShippingThreshold = 300m;
    public const decimal StandardShippingFee = 15m;

    /// <summary>Flat fee below the free-shipping threshold, free above it.</summary>
    public static decimal CalculateShippingFee(decimal subtotal)
        => subtotal >= FreeShippingThreshold ? 0m : StandardShippingFee;

    /// <summary>
    /// Converts the caller's cart into an order inside a single transaction: re-validates
    /// every line against live stock and price, decrements stock, snapshots unit prices,
    /// and clears the cart. Either all of that happens or none of it does.
    /// </summary>
    public async Task<int> CheckoutAsync(
        int userId, CheckoutRequest request, CancellationToken ct)
    {
        var cartItems = await db.CartItems
            .Include(c => c.Perfume)
            .Where(c => c.UserId == userId)
            .OrderBy(c => c.Id)
            .ToListAsync(ct);

        if (cartItems.Count == 0)
            throw new DomainValidationException("Your cart is empty.");

        // Re-check stock at checkout time: it may have been sold to someone else
        // since the item was added to the cart.
        var shortfalls = cartItems
            .Where(c => c.Quantity > c.Perfume.StockQty)
            .Select(c => c.Perfume.StockQty == 0
                ? $"{c.Perfume.Name} is out of stock"
                : $"only {c.Perfume.StockQty} of {c.Perfume.Name} left")
            .ToList();

        if (shortfalls.Count > 0)
        {
            throw new DomainValidationException(
                $"Your cart cannot be completed: {string.Join("; ", shortfalls)}. " +
                "Please adjust the quantities and try again.");
        }

        var subtotal = cartItems.Sum(c => c.Perfume.Price * c.Quantity);
        var shippingFee = CalculateShippingFee(subtotal);

        var order = new Order
        {
            UserId = userId,
            OrderNumber = await NextOrderNumberAsync(ct),
            Status = OrderStatus.Pending,
            Subtotal = subtotal,
            ShippingFee = shippingFee,
            Total = subtotal + shippingFee,
            ShippingAddress = request.ShippingAddress.Trim(),
            PlacedAt = DateTime.UtcNow,
            Items = cartItems.Select(c => new OrderItem
            {
                PerfumeId = c.PerfumeId,
                UnitPrice = c.Perfume.Price,
                Quantity = c.Quantity
            }).ToList()
        };

        foreach (var item in cartItems)
            item.Perfume.StockQty -= item.Quantity;

        db.Orders.Add(order);
        db.CartItems.RemoveRange(cartItems);

        // InMemory (used by the unit tests) has no transaction support; the relational
        // provider gets a real transaction so a mid-checkout failure rolls stock back.
        if (db.Database.IsRelational())
        {
            await using var tx = await db.Database.BeginTransactionAsync(ct);
            await db.SaveChangesAsync(ct);
            await tx.CommitAsync(ct);
        }
        else
        {
            await db.SaveChangesAsync(ct);
        }

        return order.Id;
    }

    /// <summary>Only forward transitions are allowed; a delivered or cancelled order is final.</summary>
    public static void EnsureTransitionAllowed(OrderStatus from, OrderStatus to)
    {
        if (from == to) return;

        var allowed = from switch
        {
            OrderStatus.Pending => new[] { OrderStatus.Paid, OrderStatus.Cancelled },
            OrderStatus.Paid => [OrderStatus.Shipped, OrderStatus.Cancelled],
            OrderStatus.Shipped => [OrderStatus.Delivered],
            _ => Array.Empty<OrderStatus>()
        };

        if (!allowed.Contains(to))
        {
            throw new DomainValidationException("status",
                allowed.Length == 0
                    ? $"A {from} order cannot change status."
                    : $"A {from} order can only move to: {string.Join(" or ", allowed)}.");
        }
    }

    /// <summary>Cancelling returns reserved stock to the catalogue.</summary>
    public async Task UpdateStatusAsync(int orderId, OrderStatus status, CancellationToken ct)
    {
        var order = await db.Orders
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == orderId, ct)
            ?? throw new NotFoundException($"Order {orderId} was not found.");

        EnsureTransitionAllowed(order.Status, status);

        if (status == OrderStatus.Cancelled && order.Status != OrderStatus.Cancelled)
        {
            var perfumeIds = order.Items.Select(i => i.PerfumeId).ToList();
            var perfumes = await db.Perfumes
                .Where(p => perfumeIds.Contains(p.Id))
                .ToDictionaryAsync(p => p.Id, ct);

            foreach (var item in order.Items)
            {
                if (perfumes.TryGetValue(item.PerfumeId, out var perfume))
                    perfume.StockQty += item.Quantity;
            }
        }

        order.Status = status;
        await db.SaveChangesAsync(ct);
    }

    private async Task<string> NextOrderNumberAsync(CancellationToken ct)
    {
        var today = DateTime.UtcNow;
        var prefix = $"PS-{today:yyyyMMdd}-";

        var todaysCount = await db.Orders.CountAsync(o => o.OrderNumber.StartsWith(prefix), ct);
        return $"{prefix}{todaysCount + 1:D4}";
    }
}
