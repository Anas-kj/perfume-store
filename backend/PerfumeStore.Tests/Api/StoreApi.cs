using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using PerfumeStore.Api.Data;

namespace PerfumeStore.Tests.Api;

public class StoreApi : WebApplicationFactory<Program>
{
    private readonly string databaseName = $"PerfumeTests{Guid.NewGuid():N}";
    private readonly string? sqlServer = Environment.GetEnvironmentVariable("TEST_SQLSERVER");
    private bool databaseDeleted;

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Development");

        if (string.IsNullOrWhiteSpace(sqlServer))
        {
            var path = Path.Combine(Path.GetTempPath(), $"{databaseName}.db");
            builder.UseSetting("Database:Provider", "Sqlite");
            builder.UseSetting("ConnectionStrings:Sqlite", $"Data Source={path}");
        }
        else
        {
            builder.UseSetting("Database:Provider", "SqlServer");
            builder.UseSetting("ConnectionStrings:SqlServer", $"{sqlServer};Database={databaseName}");
        }
    }

    public Task<HttpClient> AdminAsync() => LoginAsync(DbSeeder.AdminEmail, DbSeeder.AdminPassword);

    public async Task<HttpClient> LoginAsync(string email, string password)
    {
        var client = CreateClient();
        var response = await client.PostAsJsonAsync("/api/auth/login", new { email, password });
        return await WithTokenAsync(client, response);
    }

    public async Task<HttpClient> NewCustomerAsync()
    {
        var client = CreateClient();
        var response = await client.PostAsJsonAsync("/api/auth/register", new
        {
            fullName = "Test Customer",
            email = $"{Guid.NewGuid():N}@example.com",
            password = "Passw0rd!"
        });
        return await WithTokenAsync(client, response);
    }

    private static async Task<HttpClient> WithTokenAsync(
        HttpClient client, HttpResponseMessage response)
    {
        response.EnsureSuccessStatusCode();
        var body = await response.JsonAsync();
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", body.GetProperty("token").GetString());
        return client;
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing && !databaseDeleted)
        {
            databaseDeleted = true;
            using var scope = Services.CreateScope();
            scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.EnsureDeleted();
        }

        base.Dispose(disposing);
    }
}

public static class JsonResponses
{
    public static async Task<JsonElement> JsonAsync(this HttpResponseMessage response)
        => JsonSerializer.Deserialize<JsonElement>(await response.Content.ReadAsStringAsync());

    public static async Task<string?> FieldErrorAsync(this HttpResponseMessage response, string field)
        => (await response.JsonAsync()).GetProperty("errors").GetProperty(field)[0].GetString();
}
