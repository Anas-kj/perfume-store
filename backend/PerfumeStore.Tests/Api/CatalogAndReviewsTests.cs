using System.Net;
using System.Net.Http.Json;

namespace PerfumeStore.Tests.Api;

public class CatalogAndReviewsTests(StoreApi api) : IClassFixture<StoreApi>
{
    private static object Perfume(string name, decimal price = 250, string concentration = "Parfum") => new
    {
        name,
        brandId = 1,
        categoryId = 1,
        price,
        volumeMl = 50,
        concentration,
        stockQty = 5
    };

    [Fact]
    public async Task CatalogueIsFilteredSortedAndPagedByTheApi()
    {
        var response = await api.CreateClient().GetAsync(
            "/api/perfumes?minPrice=1000&maxPrice=1500&sort=price_asc&pageSize=5");
        var page = await response.JsonAsync();
        var prices = page.GetProperty("items").EnumerateArray()
            .Select(p => p.GetProperty("price").GetDecimal()).ToList();

        Assert.Equal(5, prices.Count);
        Assert.All(prices, price => Assert.InRange(price, 1000, 1500));
        Assert.Equal(prices.Order(), prices);
        Assert.True(page.GetProperty("totalCount").GetInt32() > 5);
    }

    [Fact]
    public async Task PerfumeCanBeCreatedReadUpdatedAndRemovedFromSale()
    {
        var admin = await api.AdminAsync();
        var visitor = api.CreateClient();

        var created = await admin.PostAsJsonAsync("/api/perfumes", Perfume("Cedar Trail"));
        var id = (await created.JsonAsync()).GetProperty("id").GetInt32();
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await visitor.GetAsync("/api/perfumes/cedar-trail")).StatusCode);

        var updated = await admin.PutAsJsonAsync($"/api/perfumes/{id}", Perfume("Cedar Trail", 275.50m));
        Assert.Equal(275.50m, (await updated.JsonAsync()).GetProperty("price").GetDecimal());

        var deleted = await admin.DeleteAsync($"/api/perfumes/{id}");
        Assert.Equal(HttpStatusCode.NoContent, deleted.StatusCode);
        Assert.Equal(0, await CountAsync(visitor, "/api/perfumes?q=Cedar Trail"));
        Assert.Equal(0, await CountAsync(visitor, "/api/perfumes?q=Cedar Trail&includeInactive=true"));
        Assert.Equal(1, await CountAsync(admin, "/api/perfumes?q=Cedar Trail&includeInactive=true"));
    }

    [Fact]
    public async Task PerfumesWithTheSameNameGetDifferentAddresses()
    {
        var admin = await api.AdminAsync();
        var response = await admin.PostAsJsonAsync("/api/perfumes", Perfume("Aventus"));

        Assert.Equal("aventus-2", (await response.JsonAsync()).GetProperty("slug").GetString());
    }

    [Fact]
    public async Task InvalidPerfumeIsRejectedFieldByField()
    {
        var admin = await api.AdminAsync();

        var blank = await admin.PostAsJsonAsync("/api/perfumes", Perfume("", price: 0));
        var badStrength = await admin.PostAsJsonAsync("/api/perfumes", Perfume("Valid", concentration: "Soup"));

        Assert.Equal(HttpStatusCode.BadRequest, blank.StatusCode);
        Assert.NotNull(await blank.FieldErrorAsync("name"));
        Assert.NotNull(await blank.FieldErrorAsync("price"));
        Assert.NotNull(await badStrength.FieldErrorAsync("concentration"));
    }

    [Theory]
    [InlineData("brands")]
    [InlineData("categories")]
    public async Task BrandsAndCategoriesSupportCrudButNotWhileInUse(string resource)
    {
        var admin = await api.AdminAsync();

        var created = await admin.PostAsJsonAsync($"/api/{resource}", new { name = "Brand New" });
        var id = (await created.JsonAsync()).GetProperty("id").GetInt32();
        var duplicate = await admin.PostAsJsonAsync($"/api/{resource}", new { name = "brand new" });
        var renamed = await admin.PutAsJsonAsync($"/api/{resource}/{id}", new { name = "Renamed" });

        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, duplicate.StatusCode);
        Assert.Equal("renamed", (await renamed.JsonAsync()).GetProperty("slug").GetString());
        Assert.Equal(HttpStatusCode.Conflict, (await admin.DeleteAsync($"/api/{resource}/1")).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await admin.DeleteAsync($"/api/{resource}/{id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await admin.GetAsync($"/api/{resource}/{id}")).StatusCode);
    }

    [Fact]
    public async Task CustomersCannotChangeTheCatalogue()
    {
        var customer = await api.NewCustomerAsync();

        Assert.Equal(HttpStatusCode.Forbidden,
            (await customer.PostAsJsonAsync("/api/perfumes", Perfume("Nope"))).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden,
            (await customer.DeleteAsync("/api/brands/1")).StatusCode);
    }

    [Fact]
    public async Task CustomersReviewOnceAndOnlyDeleteTheirOwnReview()
    {
        const string reviews = "/api/perfumes/1/reviews";
        var author = await api.NewCustomerAsync();
        var stranger = await api.NewCustomerAsync();

        var tooHigh = await author.PostAsJsonAsync(reviews, new { rating = 6 });
        var first = await author.PostAsJsonAsync(reviews, new { rating = 4, comment = "Lovely" });
        var second = await author.PostAsJsonAsync(reviews, new { rating = 5 });
        var id = (await first.JsonAsync()).GetProperty("id").GetInt32();

        Assert.Equal(HttpStatusCode.BadRequest, tooHigh.StatusCode);
        Assert.Equal(HttpStatusCode.Created, first.StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, second.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await stranger.DeleteAsync($"/api/reviews/{id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await author.DeleteAsync($"/api/reviews/{id}")).StatusCode);
    }

    private static async Task<int> CountAsync(HttpClient client, string url)
        => (await (await client.GetAsync(url)).JsonAsync()).GetProperty("totalCount").GetInt32();
}
