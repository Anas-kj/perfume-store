using System.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Storage;

namespace PerfumeStore.Api.Data;

public static class StockTransaction
{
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
