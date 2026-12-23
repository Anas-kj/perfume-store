using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using PerfumeStore.Api.Common.Errors;
using PerfumeStore.Api.Data;
using PerfumeStore.Api.Domain;
using PerfumeStore.Api.Features.Orders;
using Xunit;

namespace PerfumeStore.Tests;

public class OrderServiceTests : IDisposable
{
    // A connection per test keeps the database isolated and exercises real transactions.
    private readonly SqliteConnection connection = new("Data Source=:memory:");
    private readonly SqliteAppDbContext db;
    private readonly OrderService orders;
    private readonly User customer = new() { Email = "test@example.com", FullName = "Test Customer", PasswordHash = "unused" };
    private readonly Brand brand = new() { Name = "Test Brand", Slug = "test-brand" };
    private readonly Category category = new() { Name = "Oud", Slug = "oud" };
    private readonly CheckoutRequest request = new() { ShippingAddress = "18 Jasmine Street" };

    public OrderServiceTests()
    {
        connection.Open();
        db = new SqliteAppDbContext(new DbContextOptionsBuilder<SqliteAppDbContext>().UseSqlite(connection).Options);
        db.Database.EnsureCreated();
        orders = new OrderService(db);
    }

    private async Task AddCartLineAsync(string name, decimal price, int stock, int quantity)
    {
        db.CartItems.Add(new CartItem
        {
            User = customer,
            Perfume = new Perfume { Name = name, Slug = name, Brand = brand, Category = category, Price = price, StockQty = stock },
            Quantity = quantity
        });
        await db.SaveChangesAsync();
    }

    [Theory]
    [InlineData("149.99", 15)]
    [InlineData("150", 0)]
    [InlineData("150.01", 0)]
    public async Task CheckoutSnapshotsPriceChargesShippingAndReservesStock(string unitPrice, int shipping)
    {
        var price = decimal.Parse(unitPrice, System.Globalization.CultureInfo.InvariantCulture);
        await AddCartLineAsync("Amber", price, 8, 2);
        await orders.CheckoutAsync(customer.Id, request, default);
        db.ChangeTracker.Clear();

        var order = await db.Orders.Include(o => o.Items).SingleAsync();
        Assert.Equal(price * 2, order.Subtotal);
        Assert.Equal(shipping, order.ShippingFee);
        Assert.Equal(price * 2 + shipping, order.Total);
        Assert.Equal(price, Assert.Single(order.Items).UnitPrice);
        Assert.Equal(6, (await db.Perfumes.SingleAsync()).StockQty);
        Assert.Empty(await db.CartItems.ToListAsync());
    }

    [Fact]
    public async Task InsufficientStockOnSecondLineLeavesWholeCartAndStockIntact()
    {
        await AddCartLineAsync("Amber", 60, 8, 2);
        await AddCartLineAsync("Rose", 90, 1, 2);
        await Assert.ThrowsAsync<DomainValidationException>(() => orders.CheckoutAsync(customer.Id, request, default));
        db.ChangeTracker.Clear();

        Assert.Empty(await db.Orders.ToListAsync());
        Assert.Empty(await db.OrderItems.ToListAsync());
        Assert.Equal(new[] { 8, 1 }, await db.Perfumes.OrderBy(p => p.Id).Select(p => p.StockQty).ToArrayAsync());
        Assert.Equal(2, await db.CartItems.CountAsync());
    }

    [Fact]
    public async Task PerfumeRemovedFromSaleCannotBeCheckedOut()
    {
        await AddCartLineAsync("Amber", 60, 8, 1);
        var perfume = await db.Perfumes.SingleAsync();
        perfume.IsActive = false;
        await db.SaveChangesAsync();

        await Assert.ThrowsAsync<DomainValidationException>(() => orders.CheckoutAsync(customer.Id, request, default));
        db.ChangeTracker.Clear();
        Assert.Equal(8, (await db.Perfumes.SingleAsync()).StockQty);
        Assert.Single(await db.CartItems.ToListAsync());
        Assert.Empty(await db.Orders.ToListAsync());
    }

    [Fact]
    public async Task AddressLengthIsCheckedAfterTrimming()
    {
        await AddCartLineAsync("Amber", 60, 8, 1);
        request.ShippingAddress = "       abc       ";
        var error = await Assert.ThrowsAsync<DomainValidationException>(() =>
            orders.CheckoutAsync(customer.Id, request, default));
        Assert.True(error.Errors?.ContainsKey("shippingAddress"));
        Assert.Empty(await db.Orders.ToListAsync());
    }

    [Fact]
    public async Task CancellingPaidOrderRestoresStockExactlyOnce()
    {
        await AddCartLineAsync("Amber", 60, 8, 3);
        var id = await orders.CheckoutAsync(customer.Id, request, default);
        await orders.UpdateStatusAsync(id, OrderStatus.Paid, default);
        await orders.UpdateStatusAsync(id, OrderStatus.Cancelled, default);
        await orders.UpdateStatusAsync(id, OrderStatus.Cancelled, default);
        db.ChangeTracker.Clear();

        Assert.Equal(8, (await db.Perfumes.SingleAsync()).StockQty);
        Assert.Equal(OrderStatus.Cancelled, (await db.Orders.SingleAsync()).Status);
    }

    [Fact]
    public async Task DeliveredOrderCannotReturnToPending()
    {
        await AddCartLineAsync("Amber", 60, 8, 1);
        var id = await orders.CheckoutAsync(customer.Id, request, default);
        await orders.UpdateStatusAsync(id, OrderStatus.Paid, default);
        await orders.UpdateStatusAsync(id, OrderStatus.Shipped, default);
        await orders.UpdateStatusAsync(id, OrderStatus.Delivered, default);
        await Assert.ThrowsAsync<DomainValidationException>(() => orders.UpdateStatusAsync(id, OrderStatus.Pending, default));
        db.ChangeTracker.Clear();
        Assert.Equal(OrderStatus.Delivered, (await db.Orders.SingleAsync()).Status);
    }

    public void Dispose()
    {
        db.Dispose();
        connection.Dispose();
    }
}
