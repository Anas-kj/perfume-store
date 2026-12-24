using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace PerfumeStore.Tests.Api;

public class AuthAndUsersTests(StoreApi api) : IClassFixture<StoreApi>
{
    [Fact]
    public async Task RegisteringTwiceReportsTheProblemOnTheEmailField()
    {
        var client = api.CreateClient();
        var account = new { fullName = "Sara Test", email = "sara@example.com", password = "Passw0rd!" };

        var first = await client.PostAsJsonAsync("/api/auth/register", account);
        var second = await client.PostAsJsonAsync("/api/auth/register", account);

        Assert.Equal(HttpStatusCode.OK, first.StatusCode);
        Assert.Equal("Customer", (await first.JsonAsync()).GetProperty("user").GetProperty("role").GetString());
        Assert.Equal(HttpStatusCode.Conflict, second.StatusCode);
        Assert.Equal("That email is already registered.", await second.FieldErrorAsync("email"));
    }

    [Theory]
    [InlineData("layla@example.com")]
    [InlineData("nobody@example.com")]
    public async Task FailedLoginNeverRevealsWhetherTheEmailExists(string email)
    {
        var response = await api.CreateClient()
            .PostAsJsonAsync("/api/auth/login", new { email, password = "wrong-password" });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("Email or password is incorrect.",
            (await response.JsonAsync()).GetProperty("detail").GetString());
    }

    [Theory]
    [InlineData("/api/users")]
    [InlineData("/api/orders/all")]
    [InlineData("/api/dashboard/admin")]
    public async Task AdminEndpointsAnswer401ThenForbidCustomersThenAllowAdmins(string path)
    {
        var customer = await api.NewCustomerAsync();
        var admin = await api.AdminAsync();

        Assert.Equal(HttpStatusCode.Unauthorized, (await api.CreateClient().GetAsync(path)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await customer.GetAsync(path)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await admin.GetAsync(path)).StatusCode);
    }

    [Fact]
    public async Task TamperedTokenIsRejected()
    {
        var customer = await api.NewCustomerAsync();
        var parts = customer.DefaultRequestHeaders.Authorization!.Parameter!.Split('.');
        var payload = parts[1][0] == 'e' ? 'f' + parts[1][1..] : 'e' + parts[1][1..];
        customer.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", $"{parts[0]}.{payload}.{parts[2]}");

        Assert.Equal(HttpStatusCode.Unauthorized, (await customer.GetAsync("/api/auth/me")).StatusCode);
    }

    [Fact]
    public async Task AdminCanPromoteACustomerButNotDemoteOrDeleteThemselves()
    {
        var customer = await api.NewCustomerAsync();
        var customerId = await IdOfAsync(customer);
        var admin = await api.AdminAsync();
        var adminId = await IdOfAsync(admin);

        var promoted = await admin.PutAsJsonAsync($"/api/users/{customerId}/role", new { role = "Admin" });
        var demoteSelf = await admin.PutAsJsonAsync($"/api/users/{adminId}/role", new { role = "Customer" });
        var deleteSelf = await admin.DeleteAsync($"/api/users/{adminId}");

        Assert.Equal("Admin", (await promoted.JsonAsync()).GetProperty("role").GetString());
        Assert.Equal(HttpStatusCode.BadRequest, demoteSelf.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, deleteSelf.StatusCode);
    }

    [Fact]
    public async Task CustomersWithOrdersCannotBeDeleted()
    {
        var admin = await api.AdminAsync();
        var layla = await api.LoginAsync("layla@example.com", "Customer123!");
        var newcomer = await api.NewCustomerAsync();

        var withOrders = await admin.DeleteAsync($"/api/users/{await IdOfAsync(layla)}");
        var withoutOrders = await admin.DeleteAsync($"/api/users/{await IdOfAsync(newcomer)}");

        Assert.Equal(HttpStatusCode.Conflict, withOrders.StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, withoutOrders.StatusCode);
    }

    private static async Task<int> IdOfAsync(HttpClient client)
        => (await (await client.GetAsync("/api/auth/me")).JsonAsync()).GetProperty("id").GetInt32();
}
