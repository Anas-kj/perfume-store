using Microsoft.EntityFrameworkCore;
using PerfumeStore.Api.Domain;

namespace PerfumeStore.Api.Data;

/// <summary>
/// The model is provider-agnostic. Two thin subclasses exist
/// (<see cref="SqlServerAppDbContext"/>, <see cref="SqliteAppDbContext"/>) only so that
/// each provider gets its own migration set — EF Core cannot keep two providers' migrations
/// under a single context. Application code always injects <see cref="AppDbContext"/> and
/// never needs to know which provider is active.
/// </summary>
public abstract class AppDbContext(DbContextOptions options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Brand> Brands => Set<Brand>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Perfume> Perfumes => Set<Perfume>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<CartItem> CartItems => Set<CartItem>();
    public DbSet<WishlistItem> WishlistItems => Set<WishlistItem>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

        if (Database.IsSqlite())
            MapDecimalsAsDouble(modelBuilder);
    }

    /// <summary>
    /// SQLite has no decimal type. Left alone, EF Core stores decimals as TEXT, and
    /// "ORDER BY Price" then sorts lexicographically — 9.00 would come after 100.00,
    /// silently breaking price sorting on the catalogue. Storing them as REAL keeps
    /// comparisons numeric. Money stays decimal in C#; only the storage type changes,
    /// and only for the local development provider.
    /// </summary>
    private static void MapDecimalsAsDouble(ModelBuilder modelBuilder)
    {
        var decimalProperties = modelBuilder.Model
            .GetEntityTypes()
            .SelectMany(entity => entity.GetProperties())
            .Where(property =>
                property.ClrType == typeof(decimal) ||
                property.ClrType == typeof(decimal?));

        foreach (var property in decimalProperties)
            property.SetProviderClrType(typeof(double));
    }
}

public class SqlServerAppDbContext(DbContextOptions<SqlServerAppDbContext> options)
    : AppDbContext(options);

public class SqliteAppDbContext(DbContextOptions<SqliteAppDbContext> options)
    : AppDbContext(options);
