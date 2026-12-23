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
        new() { Name = "Al Haramain", Slug = "al-haramain", Country = "United Arab Emirates",
                Description = "Heritage Emirati house known for deep, resinous oud compositions." },
        new() { Name = "Lattafa", Slug = "lattafa", Country = "United Arab Emirates",
                Description = "Modern Dubai perfumer blending Western structure with Arabian depth." },
        new() { Name = "Swiss Arabian", Slug = "swiss-arabian", Country = "United Arab Emirates",
                Description = "One of the oldest perfume houses in the Gulf, founded in 1974." },
        new() { Name = "Rasasi", Slug = "rasasi", Country = "United Arab Emirates",
                Description = "Contemporary Emirati label with a strong attar tradition." },
        new() { Name = "Ajmal", Slug = "ajmal", Country = "United Arab Emirates",
                Description = "Family house specialising in pure oud distillation since 1951." },
        new() { Name = "Arabian Oud", Slug = "arabian-oud", Country = "Saudi Arabia",
                Description = "Riyadh-based house and the largest oud retailer in the region." },
        new() { Name = "Amouage", Slug = "amouage", Country = "Oman",
                Description = "Omani high-perfumery house founded in Muscat in 1983." }
    ];

    private static List<Category> SeedCategories() =>
    [
        new() { Name = "Oud", Slug = "oud",
                Description = "Resinous agarwood compositions — the signature of Arabian perfumery." },
        new() { Name = "Floral", Slug = "floral",
                Description = "Rose, jasmine and orange blossom at the centre." },
        new() { Name = "Musk", Slug = "musk",
                Description = "Soft, skin-close white musks and powdery blends." },
        new() { Name = "Attar", Slug = "attar",
                Description = "Traditional alcohol-free concentrated oils." },
        new() { Name = "Gift Sets", Slug = "gift-sets",
                Description = "Curated multi-piece collections presented in gift packaging." }
    ];

    /// <summary>Product photos served from <c>frontend/public/products</c>.</summary>
    private static readonly Dictionary<string, string> Photos = new()
    {
        ["Guidance 46"] = "/products/amouage-guidance-46.webp",
        ["Outlands"] = "/products/amouage-outlands.jpeg"
    };

    private static List<Perfume> SeedPerfumes(List<Brand> brands, List<Category> categories)
    {
        var b = brands.ToDictionary(x => x.Slug, x => x.Id);
        var c = categories.ToDictionary(x => x.Slug, x => x.Id);

        (string Name, string BrandSlug, string CategorySlug, decimal Price, int Volume,
            Concentration Conc, int Stock, string Notes)[] rows =
        [
            ("Amber Oud Rouge", "al-haramain", "oud", 189.00m, 60, Concentration.EauDeParfum, 24,
             "Saffron and raspberry over a dense amber-oud base."),
            ("Oud Al Layl", "al-haramain", "oud", 245.00m, 75, Concentration.EauDeParfum, 12,
             "Night-blooming jasmine wrapped around Cambodian oud."),
            ("Detour Noir", "al-haramain", "musk", 142.00m, 100, Concentration.EauDeParfum, 31,
             "Vanilla, tonka and a clean white musk drydown."),
            ("Khamrah", "lattafa", "oud", 165.00m, 100, Concentration.EauDeParfum, 42,
             "Date liqueur, cinnamon and praline over oud and benzoin."),
            ("Asad Zanzibar", "lattafa", "oud", 128.00m, 100, Concentration.EauDeParfum, 18,
             "Pineapple and bergamot cut with smoky agarwood."),
            ("Yara Tous", "lattafa", "floral", 96.00m, 100, Concentration.EauDeParfum, 56,
             "Orange blossom, heliotrope and a creamy vanilla base."),
            ("Fakhar Rose", "lattafa", "floral", 110.00m, 100, Concentration.EauDeParfum, 7,
             "Damask rose layered with patchouli and amber."),
            ("Shaghaf Oud", "swiss-arabian", "oud", 210.00m, 75, Concentration.EauDeParfum, 15,
             "Rose and saffron over a resinous oud heart."),
            ("Layali Rouge", "swiss-arabian", "floral", 134.00m, 50, Concentration.EauDeParfum, 22,
             "Red berries and Turkish rose with a powdery finish."),
            ("Casablanca Musk", "swiss-arabian", "musk", 88.00m, 50, Concentration.EauDeToilette, 64,
             "Bright citrus opening settling into soft white musk."),
            ("Hawas Ice", "rasasi", "musk", 156.00m, 100, Concentration.EauDeParfum, 29,
             "Aquatic bergamot, apple and ambergris."),
            ("Daarej Attar", "rasasi", "attar", 198.00m, 12, Concentration.Attar, 9,
             "Concentrated rose-oud oil in the traditional style."),
            ("La Yuqawam", "rasasi", "oud", 320.00m, 75, Concentration.Parfum, 6,
             "Leather, tobacco and aged oud — the house's flagship."),
            ("Aristocrat Blue", "rasasi", "musk", 118.00m, 75, Concentration.EauDeParfum, 38,
             "Grapefruit and lavender over cedar and musk."),
            ("Dahn Al Oudh", "ajmal", "attar", 420.00m, 6, Concentration.Oil, 4,
             "Pure distilled agarwood oil, aged three years."),
            ("Aurum Blossom", "ajmal", "floral", 152.00m, 75, Concentration.EauDeParfum, 27,
             "Peach, jasmine and sandalwood."),
            ("Wisal Dhahab", "ajmal", "oud", 188.00m, 50, Concentration.EauDeParfum, 16,
             "Honeyed rose with a warm woody trail."),
            ("Amber Wisal", "ajmal", "musk", 99.00m, 50, Concentration.EauDeToilette, 48,
             "Soft amber and musk for everyday wear."),
            ("Kalemat Black", "arabian-oud", "oud", 275.00m, 100, Concentration.EauDeParfum, 11,
             "Honey, fig and smoked oud."),
            ("Woody Intense", "arabian-oud", "oud", 230.00m, 75, Concentration.EauDeParfum, 19,
             "Dry cedar, vetiver and agarwood."),
            ("Rose Taifi", "arabian-oud", "floral", 265.00m, 50, Concentration.Parfum, 8,
             "Single-origin Taif rose, harvested by hand."),
            ("Mukhallat Malaki", "arabian-oud", "attar", 310.00m, 12, Concentration.Attar, 5,
             "Royal blend of oud, rose and sandalwood oils."),
            ("Discovery Collection", "lattafa", "gift-sets", 220.00m, 150, Concentration.EauDeParfum, 14,
             "Five 30ml travel sprays spanning the house's bestsellers."),
            ("Heritage Oud Set", "al-haramain", "gift-sets", 385.00m, 180, Concentration.EauDeParfum, 6,
             "Three full-size oud fragrances in a lacquered presentation box."),
            ("Outlands", "amouage", "oud", 1390.00m, 100, Concentration.EauDeParfum, 9,
             "A warm, resinous composition from the Omani house, in its signature domed bottle."),
            ("Guidance 46", "amouage", "floral", 1690.00m, 100, Concentration.Parfum, 13,
             "The richer, extrait-strength take on Guidance: rose and saffron over creamy sandalwood.")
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
            // Null until real photography exists; the storefront draws a bottle instead.
            ImageUrl = Photos.GetValueOrDefault(r.Name),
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
            (layla, "khamrah", 5, "Incredible projection. Lasts a full working day on me."),
            (layla, "amber-oud-rouge", 4, "Beautiful opening, though the drydown is a little sweet."),
            (layla, "rose-taifi", 5, "Worth every dirham. The rose is startlingly real."),
            (omar, "khamrah", 4, "Lives up to the hype, but it is heavy for summer."),
            (omar, "la-yuqawam", 5, "The leather note is exceptional. My signature scent now."),
            (omar, "hawas-ice", 3, "Pleasant but fairly generic — many blue fragrances smell like this.")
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
            (5, 8,  "layla@example.com", OrderStatus.Delivered, [("khamrah", 1), ("yara-tous", 1)]),
            (5, 21, "omar@example.com",  OrderStatus.Delivered, [("hawas-ice", 2)]),
            (4, 4,  "layla@example.com", OrderStatus.Delivered, [("amber-oud-rouge", 1)]),
            (4, 17, "omar@example.com",  OrderStatus.Delivered, [("asad-zanzibar", 1), ("casablanca-musk", 2)]),
            (4, 28, "layla@example.com", OrderStatus.Cancelled, [("rose-taifi", 1)]),
            (3, 6,  "omar@example.com",  OrderStatus.Delivered, [("la-yuqawam", 1)]),
            (3, 19, "layla@example.com", OrderStatus.Delivered, [("shaghaf-oud", 1), ("layali-rouge", 1)]),
            (2, 2,  "layla@example.com", OrderStatus.Delivered, [("discovery-collection", 1)]),
            (2, 14, "omar@example.com",  OrderStatus.Delivered, [("aristocrat-blue", 1), ("amber-wisal", 1)]),
            (2, 26, "layla@example.com", OrderStatus.Shipped,   [("kalemat-black", 1)]),
            (1, 9,  "omar@example.com",  OrderStatus.Delivered, [("woody-intense", 1)]),
            (1, 22, "layla@example.com", OrderStatus.Shipped,   [("rose-taifi", 1), ("fakhar-rose", 1)]),
            (0, 3,  "omar@example.com",  OrderStatus.Paid,      [("khamrah", 1), ("daarej-attar", 1)]),
            (0, 7,  "layla@example.com", OrderStatus.Paid,      [("aurum-blossom", 2)]),
            (0, 11, "omar@example.com",  OrderStatus.Pending,   [("mukhallat-malaki", 1)])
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
                    ? "Apartment 14B, Marina Heights, Dubai Marina, Dubai, UAE"
                    : "Villa 27, Al Wasl Road, Jumeirah 2, Dubai, UAE",
                PlacedAt = placedAt,
                Items = items
            });
        }

        return orders;
    }
}
