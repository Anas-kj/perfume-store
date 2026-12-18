using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PerfumeStore.Api.Domain;

namespace PerfumeStore.Api.Data.Configurations;

public class PerfumeConfiguration : IEntityTypeConfiguration<Perfume>
{
    public void Configure(EntityTypeBuilder<Perfume> b)
    {
        b.Property(x => x.Name).IsRequired().HasMaxLength(150);
        b.Property(x => x.Slug).IsRequired().HasMaxLength(180);
        b.Property(x => x.Description).HasMaxLength(2000);
        b.Property(x => x.ImageUrl).HasMaxLength(500);
        b.Property(x => x.Price).HasPrecision(10, 2);
        b.Property(x => x.Concentration).HasConversion<string>().HasMaxLength(30);
        b.HasIndex(x => x.Slug).IsUnique();

        b.HasOne(x => x.Brand)
            .WithMany(x => x.Perfumes)
            .HasForeignKey(x => x.BrandId)
            .OnDelete(DeleteBehavior.Restrict);

        b.HasOne(x => x.Category)
            .WithMany(x => x.Perfumes)
            .HasForeignKey(x => x.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        b.ToTable(t => t.HasCheckConstraint("CK_Perfume_StockQty", "[StockQty] >= 0"));
    }
}
