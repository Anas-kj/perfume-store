namespace PerfumeStore.Api.Domain;

public enum UserRole
{
    Customer = 0,
    Admin = 1
}

public enum OrderStatus
{
    Pending = 0,
    Paid = 1,
    Shipped = 2,
    Delivered = 3,
    Cancelled = 4
}

public enum Concentration
{
    EauDeToilette = 0,
    EauDeParfum = 1,
    Parfum = 2,
    Attar = 3,
    Oil = 4
}
