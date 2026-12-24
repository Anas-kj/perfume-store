using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

namespace PerfumeStore.Tests.Api;

public class CartOrdersAndDashboardTests(StoreApi api) : IClassFixture<StoreApi>
{
    private static readonly object Address = new { shippingAddress = "12 Test Street, Kuala Lumpur" };

    [Fact]
    public async Task AddingTheSamePerfumeTwiceRaisesTheQuantityUpToTheStock()
    {
        var customer = await api.NewCustomerAsync();
        var perfume = await PerfumeAsync(customer, "jubilation-25");
        var id = perfume.GetProperty("id").GetInt32();
        var stock = perfume.GetProperty("stockQty").GetInt32();

        await AddAsync(customer, id, 1);
        var cart = await (await AddAsync(customer, id, stock - 1)).JsonAsync();
        var tooMany = await AddAsync(customer, id, 1);

        Assert.Equal(1, cart.GetProperty("items").GetArrayLength());
        Assert.Equal(stock, cart.GetProperty("totalQuantity").GetInt32());
        Assert.Equal(HttpStatusCode.BadRequest, tooMany.StatusCode);
        Assert.Equal($"Only {stock} of Jubilation 25 left in stock.", await tooMany.FieldErrorAsync("quantity"));
    }

    [Fact]
    public async Task CartLinesBelongToOneCustomer()
    {
        var owner = await api.NewCustomerAsync();
        var stranger = await api.NewCustomerAsync();
        var cart = await (await AddAsync(owner, 1, 1)).JsonAsync();
        var line = cart.GetProperty("items")[0].GetProperty("id").GetInt32();

        var update = await stranger.PutAsJsonAsync($"/api/cart/items/{line}", new { quantity = 2 });
        var delete = await stranger.DeleteAsync($"/api/cart/items/{line}");

        Assert.Equal(HttpStatusCode.Forbidden, update.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, delete.StatusCode);
    }

    [Fact]
    public async Task WishlistItemMovesToTheCart()
    {
        var customer = await api.NewCustomerAsync();

        var saved = await customer.PostAsJsonAsync("/api/wishlist", new { perfumeId = 2 });
        var again = await customer.PostAsJsonAsync("/api/wishlist", new { perfumeId = 2 });
        var cart = await (await customer.PostAsync("/api/cart/from-wishlist/2", null)).JsonAsync();
        var wishlist = await (await customer.GetAsync("/api/wishlist")).JsonAsync();

        Assert.Equal(HttpStatusCode.OK, saved.StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, again.StatusCode);
        Assert.Equal(2, cart.GetProperty("items")[0].GetProperty("perfumeId").GetInt32());
        Assert.Equal(0, wishlist.GetArrayLength());
    }

    [Fact]
    public async Task OrderTakesStockAndCancellingReturnsIt()
    {
        var customer = await api.NewCustomerAsync();
        var stranger = await api.NewCustomerAsync();
        var admin = await api.AdminAsync();
        var perfume = await PerfumeAsync(customer, "gypsy-water");
        var stock = perfume.GetProperty("stockQty").GetInt32();
        await AddAsync(customer, perfume.GetProperty("id").GetInt32(), 1);

        var placed = await customer.PostAsJsonAsync("/api/orders", Address);
        var order = await placed.JsonAsync();
        var url = $"/api/orders/{order.GetProperty("id").GetInt32()}";

        Assert.Equal(HttpStatusCode.Created, placed.StatusCode);
        Assert.Equal(195, order.GetProperty("subtotal").GetDecimal());
        Assert.Equal(15, order.GetProperty("shippingFee").GetDecimal());
        Assert.Equal(210, order.GetProperty("total").GetDecimal());
        Assert.Equal(stock - 1, await StockAsync(customer, "gypsy-water"));
        Assert.Equal(HttpStatusCode.Forbidden, (await stranger.GetAsync(url)).StatusCode);

        var skipped = await admin.PutAsJsonAsync($"{url}/status", new { status = "Delivered" });
        var cancelled = await admin.PutAsJsonAsync($"{url}/status", new { status = "Cancelled" });

        Assert.Equal(HttpStatusCode.BadRequest, skipped.StatusCode);
        Assert.Equal(HttpStatusCode.OK, cancelled.StatusCode);
        Assert.Equal(stock, await StockAsync(customer, "gypsy-water"));
    }

    [Fact]
    public async Task CheckoutRejectsAnEmptyCartAndAShortAddress()
    {
        var customer = await api.NewCustomerAsync();

        var emptyCart = await customer.PostAsJsonAsync("/api/orders", Address);
        var shortAddress = await customer.PostAsJsonAsync("/api/orders", new { shippingAddress = "abc" });

        Assert.Equal("Your cart is empty.", (await emptyCart.JsonAsync()).GetProperty("detail").GetString());
        Assert.NotNull(await shortAddress.FieldErrorAsync("shippingAddress"));
    }

    [Fact]
    public async Task TwoCustomersCannotBothBuyTheLastBottle()
    {
        var admin = await api.AdminAsync();
        var created = await admin.PostAsJsonAsync("/api/perfumes", new
        {
            name = "Last Bottle", brandId = 1, categoryId = 1, price = 400,
            volumeMl = 50, concentration = "Parfum", stockQty = 1
        });
        var id = (await created.JsonAsync()).GetProperty("id").GetInt32();
        var buyers = new[] { await api.NewCustomerAsync(), await api.NewCustomerAsync() };
        foreach (var buyer in buyers) await AddAsync(buyer, id, 1);

        var results = await Task.WhenAll(buyers.Select(b => b.PostAsJsonAsync("/api/orders", Address)));

        Assert.Equal([HttpStatusCode.Created, HttpStatusCode.BadRequest],
            results.Select(r => r.StatusCode).Order());
        Assert.Equal(0, await StockAsync(admin, "last-bottle"));
    }

    [Fact]
    public async Task DashboardsReturnSixMonthsAndEveryStatus()
    {
        var admin = await api.AdminAsync();
        var customer = await api.NewCustomerAsync();

        var store = await (await admin.GetAsync("/api/dashboard/admin")).JsonAsync();
        var personal = await (await customer.GetAsync("/api/dashboard/customer")).JsonAsync();

        Assert.Equal(6, store.GetProperty("revenueByMonth").GetArrayLength());
        Assert.Equal(5, store.GetProperty("ordersByStatus").GetArrayLength());
        Assert.Equal(5, store.GetProperty("topPerfumes").GetArrayLength());
        Assert.All(store.GetProperty("lowStock").EnumerateArray(),
            p => Assert.True(p.GetProperty("stockQty").GetInt32() < 10));
        Assert.Equal(6, personal.GetProperty("spendByMonth").GetArrayLength());
        Assert.Equal(0, personal.GetProperty("totalOrders").GetInt32());
    }

    [Fact]
    public async Task OrdersCountAsRevenueOnlyWhilePaid()
    {
        var admin = await api.AdminAsync();
        var customer = await api.NewCustomerAsync();
        var me = await (await customer.GetAsync("/api/auth/me")).JsonAsync();
        var userId = me.GetProperty("id").GetInt32();
        var before = await RevenueAsync(admin);
        var perfume = await PerfumeAsync(customer, "gypsy-water");
        await AddAsync(customer, perfume.GetProperty("id").GetInt32(), 1);

        var order = await (await customer.PostAsJsonAsync("/api/orders", Address)).JsonAsync();
        var url = $"/api/orders/{order.GetProperty("id").GetInt32()}/status";
        var total = order.GetProperty("total").GetDecimal();
        await AssertCountedAsync(0);

        foreach (var (status, counted) in new[] { ("Paid", total), ("Cancelled", 0m) })
        {
            var updated = await admin.PutAsJsonAsync(url, new { status });
            Assert.Equal(HttpStatusCode.OK, updated.StatusCode);
            await AssertCountedAsync(counted);
        }

        async Task AssertCountedAsync(decimal expected)
        {
            var personal = await (await customer.GetAsync("/api/dashboard/customer")).JsonAsync();
            var users = await (await admin.GetAsync("/api/users")).JsonAsync();
            var listed = users.EnumerateArray().Single(u => u.GetProperty("id").GetInt32() == userId);

            Assert.Equal(before + expected, await RevenueAsync(admin));
            Assert.Equal(expected, personal.GetProperty("totalSpent").GetDecimal());
            Assert.Equal(expected, listed.GetProperty("totalSpent").GetDecimal());
        }
    }

    private static async Task<decimal> RevenueAsync(HttpClient admin)
        => (await (await admin.GetAsync("/api/dashboard/admin")).JsonAsync())
            .GetProperty("revenueAllTime").GetDecimal();

    private static Task<HttpResponseMessage> AddAsync(HttpClient client, int perfumeId, int quantity)
        => client.PostAsJsonAsync("/api/cart/items", new { perfumeId, quantity });

    private static async Task<JsonElement> PerfumeAsync(HttpClient client, string slug)
        => await (await client.GetAsync($"/api/perfumes/{slug}")).JsonAsync();

    private static async Task<int> StockAsync(HttpClient client, string slug)
        => (await PerfumeAsync(client, slug)).GetProperty("stockQty").GetInt32();
}
