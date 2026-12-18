using System.Globalization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PerfumeStore.Api.Common.Auth;
using PerfumeStore.Api.Data;
using PerfumeStore.Api.Domain;

namespace PerfumeStore.Api.Features.Dashboard;

[ApiController]
[Route("api/dashboard")]
[Authorize]
public class DashboardController(AppDbContext db, ICurrentUser currentUser) : ControllerBase
{
    private const int MonthsOfHistory = 6;
    private const int LowStockThreshold = 10;

    [HttpGet("customer")]
    public async Task<ActionResult<CustomerDashboardDto>> Customer(CancellationToken ct)
    {
        var userId = currentUser.RequireId();
        var since = StartOfMonth(DateTime.UtcNow.AddMonths(-(MonthsOfHistory - 1)));

        var billable = db.Orders.Where(o =>
            o.UserId == userId && o.Status != OrderStatus.Cancelled);

        var totals = await billable
            .GroupBy(_ => 1)
            .Select(g => new { Count = g.Count(), Sum = g.Sum(o => (decimal?)o.Total) ?? 0m })
            .FirstOrDefaultAsync(ct);

        // Aggregated in SQL, then padded in memory so months with no orders still
        // appear on the chart as zero rather than being dropped.
        var monthly = await billable
            .Where(o => o.PlacedAt >= since)
            .GroupBy(o => new { o.PlacedAt.Year, o.PlacedAt.Month })
            .Select(g => new
            {
                g.Key.Year,
                g.Key.Month,
                Value = g.Sum(o => o.Total),
                OrderCount = g.Count()
            })
            .ToListAsync(ct);

        var recent = await db.Orders.AsNoTracking()
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.PlacedAt)
            .Take(5)
            .Select(o => new RecentOrderDto
            {
                Id = o.Id,
                OrderNumber = o.OrderNumber,
                Status = o.Status.ToString(),
                Total = o.Total,
                PlacedAt = o.PlacedAt,
                CustomerName = o.User.FullName
            })
            .ToListAsync(ct);

        return Ok(new CustomerDashboardDto
        {
            TotalOrders = totals?.Count ?? 0,
            TotalSpent = totals?.Sum ?? 0m,
            WishlistCount = await db.WishlistItems.CountAsync(w => w.UserId == userId, ct),
            CartCount = await db.CartItems.Where(c => c.UserId == userId)
                .SumAsync(c => (int?)c.Quantity, ct) ?? 0,
            SpendByMonth = BuildMonthlySeries(
                monthly.Select(m => (m.Year, m.Month, m.Value, m.OrderCount))),
            RecentOrders = recent
        });
    }

    [HttpGet("admin")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<AdminDashboardDto>> Admin(CancellationToken ct)
    {
        var now = DateTime.UtcNow;
        var startOfThisMonth = StartOfMonth(now);
        var since = StartOfMonth(now.AddMonths(-(MonthsOfHistory - 1)));

        var billable = db.Orders.Where(o => o.Status != OrderStatus.Cancelled);

        var monthly = await billable
            .Where(o => o.PlacedAt >= since)
            .GroupBy(o => new { o.PlacedAt.Year, o.PlacedAt.Month })
            .Select(g => new
            {
                g.Key.Year,
                g.Key.Month,
                Value = g.Sum(o => o.Total),
                OrderCount = g.Count()
            })
            .ToListAsync(ct);

        var byStatus = await db.Orders
            .GroupBy(o => o.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToListAsync(ct);

        var topPerfumes = await db.OrderItems
            .Where(i => i.Order.Status != OrderStatus.Cancelled)
            .GroupBy(i => new { i.PerfumeId, i.Perfume.Name, BrandName = i.Perfume.Brand.Name })
            .Select(g => new TopPerfumeDto
            {
                PerfumeId = g.Key.PerfumeId,
                Name = g.Key.Name,
                BrandName = g.Key.BrandName,
                UnitsSold = g.Sum(i => i.Quantity),
                Revenue = g.Sum(i => i.UnitPrice * i.Quantity)
            })
            .OrderByDescending(x => x.UnitsSold)
            .Take(5)
            .ToListAsync(ct);

        var lowStock = await db.Perfumes.AsNoTracking()
            .Where(p => p.IsActive && p.StockQty < LowStockThreshold)
            .OrderBy(p => p.StockQty)
            .Take(10)
            .Select(p => new LowStockDto
            {
                PerfumeId = p.Id,
                Name = p.Name,
                BrandName = p.Brand.Name,
                StockQty = p.StockQty
            })
            .ToListAsync(ct);

        var recent = await db.Orders.AsNoTracking()
            .OrderByDescending(o => o.PlacedAt)
            .Take(8)
            .Select(o => new RecentOrderDto
            {
                Id = o.Id,
                OrderNumber = o.OrderNumber,
                Status = o.Status.ToString(),
                Total = o.Total,
                PlacedAt = o.PlacedAt,
                CustomerName = o.User.FullName
            })
            .ToListAsync(ct);

        return Ok(new AdminDashboardDto
        {
            RevenueThisMonth = await billable
                .Where(o => o.PlacedAt >= startOfThisMonth)
                .SumAsync(o => (decimal?)o.Total, ct) ?? 0m,
            RevenueAllTime = await billable.SumAsync(o => (decimal?)o.Total, ct) ?? 0m,
            TotalOrders = await db.Orders.CountAsync(ct),
            TotalCustomers = await db.Users.CountAsync(u => u.Role == UserRole.Customer, ct),
            ActivePerfumes = await db.Perfumes.CountAsync(p => p.IsActive, ct),
            RevenueByMonth = BuildMonthlySeries(
                monthly.Select(m => (m.Year, m.Month, m.Value, m.OrderCount))),
            // Every status is listed, including those with zero orders, so the donut
            // chart's legend stays stable as orders move through fulfilment.
            OrdersByStatus = Enum.GetValues<OrderStatus>()
                .Select(s => new StatusSliceDto
                {
                    Status = s.ToString(),
                    Count = byStatus.FirstOrDefault(x => x.Status == s)?.Count ?? 0
                })
                .ToList(),
            TopPerfumes = topPerfumes,
            LowStock = lowStock,
            RecentOrders = recent
        });
    }

    private static DateTime StartOfMonth(DateTime value)
        => new(value.Year, value.Month, 1, 0, 0, 0, DateTimeKind.Utc);

    /// <summary>
    /// Expands sparse SQL groupings into a dense, chronologically ordered series covering
    /// the last <see cref="MonthsOfHistory"/> months.
    /// </summary>
    private static List<MonthlyPointDto> BuildMonthlySeries(
        IEnumerable<(int Year, int Month, decimal Value, int OrderCount)> rows)
    {
        var lookup = rows.ToDictionary(r => (r.Year, r.Month), r => (r.Value, r.OrderCount));
        var series = new List<MonthlyPointDto>(MonthsOfHistory);
        var cursor = StartOfMonth(DateTime.UtcNow.AddMonths(-(MonthsOfHistory - 1)));

        for (var i = 0; i < MonthsOfHistory; i++)
        {
            lookup.TryGetValue((cursor.Year, cursor.Month), out var found);

            series.Add(new MonthlyPointDto
            {
                Month = cursor.ToString("yyyy-MM", CultureInfo.InvariantCulture),
                Label = cursor.ToString("MMM", CultureInfo.InvariantCulture),
                Value = found.Value,
                OrderCount = found.OrderCount
            });

            cursor = cursor.AddMonths(1);
        }

        return series;
    }
}
