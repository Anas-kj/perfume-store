using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PerfumeStore.Api.Common;
using PerfumeStore.Api.Domain;

namespace PerfumeStore.Api.Data;

/// <summary>
/// Seeds a demonstrable catalogue plus six months of back-dated orders, so the admin
/// dashboard charts render real data the first time the application is opened.
/// </summary>
public static class DbSeeder
{
    public const string AdminEmail = "admin@perfumestore.local";
    public const string AdminPassword = "Admin123!";
    public const string CustomerPassword = "Customer123!";

    public static async Task SeedAsync(AppDbContext db, IPasswordHasher<User> hasher)
    {
        if (await db.Perfumes.AnyAsync()) return;

        var users = SeedUsers(hasher);
        db.Users.AddRange(users);

        var brands = SeedBrands();
        db.Brands.AddRange(brands);

        var categories = SeedCategories();
        db.Categories.AddRange(categories);

        await db.SaveChangesAsync();

        var perfumes = SeedPerfumes(brands, categories);
        db.Perfumes.AddRange(perfumes);
        await db.SaveChangesAsync();

        db.Reviews.AddRange(SeedReviews(users, perfumes));
        db.Orders.AddRange(SeedOrders(users, perfumes));
        await db.SaveChangesAsync();
    }

    private static List<User> SeedUsers(IPasswordHasher<User> hasher)
    {
        var users = new List<User>
        {
            new()
            {
                Email = AdminEmail,
                FullName = "Store Administrator",
                Role = UserRole.Admin,
                CreatedAt = DateTime.UtcNow.AddMonths(-8)
            },
            new()
            {
                Email = "layla@example.com",
                FullName = "Layla Haddad",
                Role = UserRole.Customer,
                CreatedAt = DateTime.UtcNow.AddMonths(-6)
            },
            new()
            {
                Email = "omar@example.com",
                FullName = "Omar Rahman",
                Role = UserRole.Customer,
                CreatedAt = DateTime.UtcNow.AddMonths(-4)
            }
        };

        foreach (var user in users)
        {
            user.PasswordHash = hasher.HashPassword(
                user, user.Role == UserRole.Admin ? AdminPassword : CustomerPassword);
        }

        return users;
    }

    private static List<Brand> SeedBrands() =>
    [
        new() { Name = "Amouage", Slug = "amouage", Country = "Oman",
                LogoUrl = "/brands/amouage.svg",
                Description = "Omani high-perfumery house founded in Muscat in 1983, built around frankincense." },
        new() { Name = "Creed", Slug = "creed", Country = "France",
                LogoUrl = "/brands/creed.svg",
                Description = "A family name in fragrance since 1760, known for bright, polished signatures." },
        new() { Name = "Parfums de Marly", Slug = "parfums-de-marly", Country = "France",
                Description = "Parisian house inspired by the court of Louis XV and its love of perfume." },
        new() { Name = "Kilian", Slug = "kilian", Country = "France",
                LogoUrl = "/brands/kilian.svg",
                Description = "Rich, indulgent Parisian perfumes founded by Kilian Hennessy." },
        new() { Name = "Byredo", Slug = "byredo", Country = "Sweden",
                LogoUrl = "/brands/byredo.svg",
                Description = "Pared-back Stockholm perfumery founded in 2006 by Ben Gorham." }
    ];

    private static List<Category> SeedCategories() =>
    [
        new() { Name = "Amber & Spice", Slug = "amber-spice",
                Description = "Warm resins, vanilla and spice for cooler evenings." },
        new() { Name = "Floral", Slug = "floral",
                Description = "Rose, jasmine and orange blossom at the centre." },
        new() { Name = "Fresh", Slug = "fresh",
                Description = "Citrus, fruit and herbs that stay light in the heat." },
        new() { Name = "Incense", Slug = "incense",
                Description = "Frankincense and myrrh — the soul of Arabian perfumery." },
        new() { Name = "Woody", Slug = "woody",
                Description = "Sandalwood, cedar and vetiver, dry and grounding." }
    ];

    private static List<Perfume> SeedPerfumes(List<Brand> brands, List<Category> categories)
    {
        var b = brands.ToDictionary(x => x.Slug, x => x.Id);
        var c = categories.ToDictionary(x => x.Slug, x => x.Id);

        (string Name, string BrandSlug, string CategorySlug, decimal Price, int Volume,
            Concentration Conc, int Stock, string Image, string Notes)[] rows =
        [
            ("Gypsy Water", "byredo", "woody", 195.00m, 12, Concentration.EauDeParfum, 22,
             "byredo-gypsy-water", "Bergamot, juniper and pine needles settling into sandalwood and vanilla. Travel size."),
            ("Mojave Ghost", "byredo", "woody", 195.00m, 12, Concentration.EauDeParfum, 31,
             "byredo-mojave-ghost", "Ambrette and violet over sheer magnolia, sandalwood and cedar. Travel size."),
            ("Love, Don't Be Shy", "kilian", "floral", 1090.00m, 50, Concentration.EauDeParfum, 14,
             "kilian-love-dont-be-shy", "Orange blossom and neroli wrapped in marshmallow and vanilla."),
            ("Angels' Share", "kilian", "amber-spice", 1090.00m, 50, Concentration.EauDeParfum, 18,
             "kilian-angels-share", "Cognac, cinnamon and tonka bean over oak, praline and vanilla."),
            ("Good Girl Gone Bad", "kilian", "floral", 1090.00m, 50, Concentration.EauDeParfum, 9,
             "kilian-good-girl-gone-bad", "Osmanthus, jasmine and rose turning to heady tuberose."),
            ("Delina", "parfums-de-marly", "floral", 1290.00m, 75, Concentration.EauDeParfum, 24,
             "parfums-de-marly-delina", "Lychee, rhubarb and bergamot over rose, peony and lily of the valley."),
            ("Layton", "parfums-de-marly", "amber-spice", 1290.00m, 125, Concentration.EauDeParfum, 27,
             "parfums-de-marly-layton", "Apple and lavender over jasmine, vanilla and warm woods."),
            ("Percival", "parfums-de-marly", "fresh", 1190.00m, 125, Concentration.EauDeParfum, 16,
             "parfums-de-marly-percival", "Bright citrus and lavender with a clean ambroxan trail."),
            ("Aventus", "creed", "fresh", 1590.00m, 50, Concentration.EauDeParfum, 42,
             "creed-aventus", "Pineapple, bergamot and blackcurrant over smoky birch, oakmoss and musk."),
            ("Aventus for Her", "creed", "fresh", 1490.00m, 75, Concentration.EauDeParfum, 15,
             "creed-aventus-for-her", "Green apple and violet with rose, peach and cassis."),
            ("Carmina", "creed", "floral", 1690.00m, 75, Concentration.EauDeParfum, 11,
             "creed-carmina", "Black cherry, saffron and pink pepper over rose, frankincense and amber."),
            ("Centaurus", "creed", "amber-spice", 1690.00m, 100, Concentration.EauDeParfum, 12,
             "creed-centaurus", "Tobacco, cardamom and cinnamon melting into vanilla, tonka and benzoin."),
            ("Green Irish Tweed", "creed", "fresh", 1590.00m, 100, Concentration.EauDeParfum, 29,
             "creed-green-irish-tweed", "Lemon verbena and violet leaf over sandalwood and ambergris."),
            ("Himalaya", "creed", "fresh", 1490.00m, 100, Concentration.EauDeParfum, 38,
             "creed-himalaya", "Grapefruit and bergamot over sandalwood, cedar and musk."),
            ("Millésime Impérial", "creed", "fresh", 1590.00m, 100, Concentration.EauDeParfum, 19,
             "creed-millesime-imperial", "Sea salt and citrus over iris and soft musk."),
            ("Wild Vetiver", "creed", "woody", 1690.00m, 100, Concentration.EauDeParfum, 13,
             "creed-wild-vetiver", "Rose centifolia over a green, earthy vetiver."),
            ("Jubilation 25", "amouage", "incense", 1450.00m, 100, Concentration.EauDeParfum, 4,
             "amouage-jubilation-25", "Ylang-ylang and rose over labdanum, frankincense and myrrh."),
            ("Epic", "amouage", "incense", 1450.00m, 100, Concentration.EauDeParfum, 8,
             "amouage-epic", "Cinnamon and damask rose carried by frankincense and oud."),
            ("Interlude", "amouage", "incense", 1450.00m, 100, Concentration.EauDeParfum, 17,
             "amouage-interlude", "Oregano and bergamot over smoky frankincense, amber and leather."),
            ("Reflection", "amouage", "fresh", 1390.00m, 100, Concentration.EauDeParfum, 26,
             "amouage-reflection", "Rosemary and neroli over jasmine, sandalwood and cedar."),
            ("Meander", "amouage", "woody", 1390.00m, 100, Concentration.EauDeParfum, 7,
             "amouage-meander", "Frankincense and orris over dry, earthy vetiver."),
            ("Crimson Rocks", "amouage", "floral", 1490.00m, 100, Concentration.EauDeParfum, 21,
             "amouage-crimson-rocks", "Rose and honey with cinnamon, vetiver and cedar."),
            ("Lineage", "amouage", "incense", 1490.00m, 100, Concentration.EauDeParfum, 6,
             "amouage-lineage", "Ginger, Sichuan pepper and saffron over layered frankincense and myrrh."),
            ("Opus XVI Timber", "amouage", "woody", 1690.00m, 100, Concentration.EauDeParfum, 5,
             "amouage-opus-xvi-timber", "Cypress, cardamom and juniper over fir balsam, frankincense and dry woods."),
            ("Outlands", "amouage", "amber-spice", 1790.00m, 100, Concentration.Parfum, 9,
             "amouage-outlands", "Cardamom and citrus over saffron, benzoin, amber and frankincense."),
            ("Guidance 46", "amouage", "floral", 1890.00m, 100, Concentration.Parfum, 13,
             "amouage-guidance-46", "The richer, extrait-strength take on Guidance: rose and saffron over creamy sandalwood.")
        ];

        var createdAt = DateTime.UtcNow.AddMonths(-7);

        return rows.Select((r, index) => new Perfume
        {
            Name = r.Name,
            Slug = Slugger.Slugify(r.Name),
            BrandId = b[r.BrandSlug],
            CategoryId = c[r.CategorySlug],
            Description = r.Notes,
            Price = r.Price,
            VolumeMl = r.Volume,
            Concentration = r.Conc,
            StockQty = r.Stock,
            // Served from frontend/public/products.
            ImageUrl = $"/products/{r.Image}.webp",
            IsActive = true,
            CreatedAt = createdAt.AddDays(index * 6)
        }).ToList();
    }

    private static List<Review> SeedReviews(List<User> users, List<Perfume> perfumes)
    {
        var layla = users.First(u => u.Email == "layla@example.com").Id;
        var omar = users.First(u => u.Email == "omar@example.com").Id;

        (int UserId, string Slug, int Rating, string Comment)[] rows =
        [
            (layla, "aventus", 5, "Incredible projection. Lasts a full working day on me."),
            (layla, "interlude", 4, "Beautiful smoky opening, though it needs an hour to settle."),
            (layla, "crimson-rocks", 5, "Worth every ringgit. The rose is startlingly real."),
            (omar, "aventus", 4, "Lives up to the hype, but everyone else is wearing it too."),
            (omar, "layton", 5, "The apple and vanilla are exceptional together. My signature scent now."),
            (omar, "himalaya", 3, "Pleasant and clean, but I expected it to last longer.")
        ];

        var bySlug = perfumes.ToDictionary(p => p.Slug, p => p.Id);

        return rows.Select((r, i) => new Review
        {
            UserId = r.UserId,
            PerfumeId = bySlug[r.Slug],
            Rating = r.Rating,
            Comment = r.Comment,
            CreatedAt = DateTime.UtcNow.AddDays(-(40 - i * 5))
        }).ToList();
    }

    /// <summary>
    /// Back-dated orders spread across the last six months. Quantities are not deducted
    /// from <see cref="Perfume.StockQty"/> here: the seeded stock figures already
    /// represent current on-hand inventory.
    /// </summary>
    private static List<Order> SeedOrders(List<User> users, List<Perfume> perfumes)
    {
        var customers = users.Where(u => u.Role == UserRole.Customer).ToList();
        var bySlug = perfumes.ToDictionary(p => p.Slug);
        var orders = new List<Order>();

        (int MonthsAgo, int Day, string CustomerEmail, OrderStatus Status,
            (string Slug, int Qty)[] Lines)[] rows =
        [
            (5, 8,  "layla@example.com", OrderStatus.Delivered, [("aventus", 1), ("gypsy-water", 1)]),
            (5, 21, "omar@example.com",  OrderStatus.Delivered, [("himalaya", 2)]),
            (4, 4,  "layla@example.com", OrderStatus.Delivered, [("interlude", 1)]),
            (4, 17, "omar@example.com",  OrderStatus.Delivered, [("delina", 1), ("mojave-ghost", 2)]),
            (4, 28, "layla@example.com", OrderStatus.Cancelled, [("crimson-rocks", 1)]),
            (3, 6,  "omar@example.com",  OrderStatus.Delivered, [("layton", 1)]),
            (3, 19, "layla@example.com", OrderStatus.Delivered, [("epic", 1), ("carmina", 1)]),
            (2, 2,  "layla@example.com", OrderStatus.Delivered, [("angels-share", 1)]),
            (2, 14, "omar@example.com",  OrderStatus.Delivered, [("percival", 1), ("gypsy-water", 1)]),
            (2, 26, "layla@example.com", OrderStatus.Shipped,   [("centaurus", 1)]),
            (1, 9,  "omar@example.com",  OrderStatus.Delivered, [("wild-vetiver", 1)]),
            (1, 22, "layla@example.com", OrderStatus.Shipped,   [("crimson-rocks", 1), ("delina", 1)]),
            (0, 3,  "omar@example.com",  OrderStatus.Paid,      [("aventus", 1), ("mojave-ghost", 1)]),
            (0, 7,  "layla@example.com", OrderStatus.Paid,      [("reflection", 2)]),
            (0, 11, "omar@example.com",  OrderStatus.Pending,   [("lineage", 1)])
        ];

        var counters = new Dictionary<string, int>();

        foreach (var row in rows)
        {
            var customer = customers.First(u => u.Email == row.CustomerEmail);
            var monthStart = new DateTime(
                DateTime.UtcNow.AddMonths(-row.MonthsAgo).Year,
                DateTime.UtcNow.AddMonths(-row.MonthsAgo).Month,
                1, 0, 0, 0, DateTimeKind.Utc);
            var placedAt = monthStart.AddDays(row.Day - 1).AddHours(10 + row.Day % 8);

            var items = row.Lines.Select(l => new OrderItem
            {
                PerfumeId = bySlug[l.Slug].Id,
                UnitPrice = bySlug[l.Slug].Price,
                Quantity = l.Qty
            }).ToList();

            var subtotal = items.Sum(i => i.UnitPrice * i.Quantity);
            var shipping = subtotal >= 300m ? 0m : 15m;

            var datePrefix = $"PS-{placedAt:yyyyMMdd}-";
            counters.TryGetValue(datePrefix, out var seq);
            counters[datePrefix] = ++seq;

            orders.Add(new Order
            {
                UserId = customer.Id,
                OrderNumber = $"{datePrefix}{seq:D4}",
                Status = row.Status,
                Subtotal = subtotal,
                ShippingFee = shipping,
                Total = subtotal + shipping,
                ShippingAddress = customer.FullName == "Layla Haddad"
                    ? "Unit 14B, Contoh Residences, 50450 Kuala Lumpur"
                    : "27 Jalan Contoh, 11600 George Town, Penang",
                PlacedAt = placedAt,
                Items = items
            });
        }

        return orders;
    }
}
