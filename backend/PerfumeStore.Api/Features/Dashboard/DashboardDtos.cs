namespace PerfumeStore.Api.Features.Dashboard;

public class MonthlyPointDto
{
    /// <summary>"2026-07" — stable sort key for the chart's x-axis.</summary>
    public string Month { get; init; } = null!;
    public string Label { get; init; } = null!;
    public decimal Value { get; init; }
    public int OrderCount { get; init; }
}

public class StatusSliceDto
{
    public string Status { get; init; } = null!;
    public int Count { get; init; }
}

public class TopPerfumeDto
{
    public int PerfumeId { get; init; }
    public string Name { get; init; } = null!;
    public string BrandName { get; init; } = null!;
    public int UnitsSold { get; init; }
    public decimal Revenue { get; init; }
}

public class LowStockDto
{
    public int PerfumeId { get; init; }
    public string Name { get; init; } = null!;
    public string BrandName { get; init; } = null!;
    public int StockQty { get; init; }
}

public class RecentOrderDto
{
    public int Id { get; init; }
    public string OrderNumber { get; init; } = null!;
    public string Status { get; init; } = null!;
    public decimal Total { get; init; }
    public DateTime PlacedAt { get; init; }
    public string CustomerName { get; init; } = null!;
}

public class CustomerDashboardDto
{
    public int TotalOrders { get; init; }
    public decimal TotalSpent { get; init; }
    public int WishlistCount { get; init; }
    public int CartCount { get; init; }
    public IReadOnlyList<MonthlyPointDto> SpendByMonth { get; init; } = [];
    public IReadOnlyList<RecentOrderDto> RecentOrders { get; init; } = [];
}

public class AdminDashboardDto
{
    public decimal RevenueThisMonth { get; init; }
    public decimal RevenueAllTime { get; init; }
    public int TotalOrders { get; init; }
    public int TotalCustomers { get; init; }
    public int ActivePerfumes { get; init; }
    public IReadOnlyList<MonthlyPointDto> RevenueByMonth { get; init; } = [];
    public IReadOnlyList<StatusSliceDto> OrdersByStatus { get; init; } = [];
    public IReadOnlyList<TopPerfumeDto> TopPerfumes { get; init; } = [];
    public IReadOnlyList<LowStockDto> LowStock { get; init; } = [];
    public IReadOnlyList<RecentOrderDto> RecentOrders { get; init; } = [];
}
