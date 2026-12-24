using System.Globalization;
using System.Linq.Expressions;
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

        var customerOrders = db.Orders.Where(o =>
            o.UserId == userId &&
            o.Status != OrderStatus.Cancelled);

        var billable = customerOrders.Where(o =>
            o.Status == OrderStatus.Paid ||
            o.Status == OrderStatus.Shipped ||
            o.Status == OrderStatus.Delivered);

        var recent = await db.Orders.AsNoTracking()
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.PlacedAt)
            .Take(5)
            .Select(RecentOrderProjection)
            .ToListAsync(ct);

        return Ok(new CustomerDashboardDto
        {
            TotalOrders = await customerOrders.CountAsync(ct),
            TotalSpent = await billable.SumAsync(o => (decimal?)o.Total, ct) ?? 0m,
            WishlistCount = await db.WishlistItems.CountAsync(w => w.UserId == userId, ct),
            CartCount = await db.CartItems.Where(c => c.UserId == userId)
                .SumAsync(c => (int?)c.Quantity, ct) ?? 0,
            SpendByMonth = await MonthlySeriesAsync(billable, ct),
            RecentOrders = recent
        });
    }

    [HttpGet("admin")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<AdminDashboardDto>> Admin(CancellationToken ct)
    {
        var startOfThisMonth = StartOfMonth(DateTime.UtcNow);
        var billable = db.Orders.Where(o =>
            o.Status == OrderStatus.Paid ||
            o.Status == OrderStatus.Shipped ||
            o.Status == OrderStatus.Delivered);

        var byStatus = await db.Orders
            .GroupBy(o => o.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToListAsync(ct);

        var topPerfumes = await db.OrderItems
            .Where(i =>
                i.Order.Status == OrderStatus.Paid ||
                i.Order.Status == OrderStatus.Shipped ||
                i.Order.Status == OrderStatus.Delivered)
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
            .Select(RecentOrderProjection)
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
            RevenueByMonth = await MonthlySeriesAsync(billable, ct),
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

    private static async Task<List<MonthlyPointDto>> MonthlySeriesAsync(
        IQueryable<Order> orders, CancellationToken ct)
    {
        var firstMonth = StartOfMonth(DateTime.UtcNow).AddMonths(-(MonthsOfHistory - 1));

        var totals = await orders
            .Where(o => o.PlacedAt >= firstMonth)
            .GroupBy(o => new { o.PlacedAt.Year, o.PlacedAt.Month })
            .Select(g => new
            {
                g.Key.Year,
                g.Key.Month,
                Value = g.Sum(o => o.Total),
                OrderCount = g.Count()
            })
            .ToListAsync(ct);

        return Enumerable.Range(0, MonthsOfHistory)
            .Select(offset => firstMonth.AddMonths(offset))
            .Select(month =>
            {
                var total = totals.FirstOrDefault(
                    t => t.Year == month.Year && t.Month == month.Month);

                return new MonthlyPointDto
                {
                    Month = month.ToString("yyyy-MM", CultureInfo.InvariantCulture),
                    Label = month.ToString("MMM", CultureInfo.InvariantCulture),
                    Value = total?.Value ?? 0m,
                    OrderCount = total?.OrderCount ?? 0
                };
            })
            .ToList();
    }

    private static readonly Expression<Func<Order, RecentOrderDto>> RecentOrderProjection =
        o => new RecentOrderDto
        {
            Id = o.Id,
            OrderNumber = o.OrderNumber,
            Status = o.Status.ToString(),
            Total = o.Total,
            PlacedAt = o.PlacedAt,
            CustomerName = o.User.FullName
        };
}
