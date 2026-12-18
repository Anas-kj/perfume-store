using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace PerfumeStore.Api.Data;

// Used only by `dotnet ef`. The connection strings here are never opened when generating
// a migration — EF just needs a configured provider to translate the model.

public class SqlServerDesignTimeFactory : IDesignTimeDbContextFactory<SqlServerAppDbContext>
{
    public SqlServerAppDbContext CreateDbContext(string[] args)
    {
        var options = new DbContextOptionsBuilder<SqlServerAppDbContext>()
            .UseSqlServer("Server=localhost,1433;Database=PerfumeStore;User Id=sa;" +
                          "Password=placeholder;TrustServerCertificate=True")
            .Options;

        return new SqlServerAppDbContext(options);
    }
}

public class SqliteDesignTimeFactory : IDesignTimeDbContextFactory<SqliteAppDbContext>
{
    public SqliteAppDbContext CreateDbContext(string[] args)
    {
        var options = new DbContextOptionsBuilder<SqliteAppDbContext>()
            .UseSqlite("Data Source=perfumestore.db")
            .Options;

        return new SqliteAppDbContext(options);
    }
}
