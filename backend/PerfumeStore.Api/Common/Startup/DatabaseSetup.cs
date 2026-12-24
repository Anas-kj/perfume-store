using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PerfumeStore.Api.Data;
using PerfumeStore.Api.Domain;

namespace PerfumeStore.Api.Common.Startup;

public static class DatabaseSetup
{
    public static IServiceCollection AddAppDatabase(
        this IServiceCollection services, IConfiguration configuration)
    {
        var provider = configuration["Database:Provider"] ?? "Sqlite";

        switch (provider.ToLowerInvariant())
        {
            case "sqlserver":
                services.AddDbContext<SqlServerAppDbContext>(options =>
                    options.UseSqlServer(configuration.GetConnectionString("SqlServer")));
                services.AddScoped<AppDbContext>(sp =>
                    sp.GetRequiredService<SqlServerAppDbContext>());
                break;

            case "sqlite":
                services.AddDbContext<SqliteAppDbContext>(options =>
                    options.UseSqlite(configuration.GetConnectionString("Sqlite")));
                services.AddScoped<AppDbContext>(sp =>
                    sp.GetRequiredService<SqliteAppDbContext>());
                break;

            default:
                throw new InvalidOperationException(
                    $"Unknown Database:Provider '{provider}'. Use 'Sqlite' or 'SqlServer'.");
        }

        return services;
    }

    public static async Task MigrateAndSeedAsync(this WebApplication app)
    {
        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher<User>>();

        await db.Database.MigrateAsync();
        await DbSeeder.SeedAsync(db, hasher);

        app.Logger.LogInformation("Database ready ({Provider}).", db.Database.ProviderName);
    }
}
