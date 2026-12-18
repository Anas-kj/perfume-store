using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PerfumeStore.Api.Domain;

namespace PerfumeStore.Api.Data.Configurations;

public class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> b)
    {
        b.Property(x => x.OrderNumber).IsRequired().HasMaxLength(30);
        b.Property(x => x.ShippingAddress).IsRequired().HasMaxLength(500);
        b.Property(x => x.Subtotal).HasPrecision(10, 2);
        b.Property(x => x.ShippingFee).HasPrecision(10, 2);
        b.Property(x => x.Total).HasPrecision(10, 2);
        b.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
        b.HasIndex(x => x.OrderNumber).IsUnique();

        b.HasOne(x => x.User)
            .WithMany(x => x.Orders)
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
