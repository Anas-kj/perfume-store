using System.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Storage;

namespace PerfumeStore.Api.Data;

public static class StockTransaction
{
    /// <summary>
    /// Starts a transaction for work that reads stock and then acts on it, letting only one
    /// run at a time. SQLite already queues writers. SQL Server would let several customers
    /// read the same rows and then deadlock updating them, failing all but one checkout, so
    /// each transaction first waits for a named lock that is released on commit or rollback.
    /// </summary>
    public static async Task<IDbContextTransaction> BeginStockTransactionAsync(
        this DatabaseFacade database, CancellationToken ct)
    {
        var tx = await database.BeginTransactionAsync(IsolationLevel.Serializable, ct);
        try
        {
            if (database.IsSqlServer())
            {
                await database.ExecuteSqlRawAsync(
                    """
                    DECLARE @result int;
                    EXEC @result = sp_getapplock @Resource = 'PerfumeStore.Stock',
                        @LockMode = 'Exclusive', @LockOwner = 'Transaction', @LockTimeout = 15000;
                    IF @result < 0 THROW 50000, 'Timed out waiting for the stock lock.', 1;
                    """, ct);
            }

            return tx;
        }
        catch
        {
            await tx.DisposeAsync();
            throw;
        }
    }
}
