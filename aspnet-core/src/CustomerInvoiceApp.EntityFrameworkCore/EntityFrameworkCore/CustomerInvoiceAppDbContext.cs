using CustomerInvoiceApp.Customers;
using CustomerInvoiceApp.Invoices;
using Microsoft.EntityFrameworkCore;
using Volo.Abp.Data;
using Volo.Abp.EntityFrameworkCore;
using Volo.Abp.EntityFrameworkCore.Modeling;

namespace CustomerInvoiceApp.EntityFrameworkCore;

[ConnectionStringName("Default")]
public class CustomerInvoiceAppDbContext : AbpDbContext<CustomerInvoiceAppDbContext>
{
    public DbSet<Customer> Customers { get; set; }
    public DbSet<Invoice> Invoices { get; set; }
    public DbSet<LineItem> LineItems { get; set; }

    public CustomerInvoiceAppDbContext(DbContextOptions<CustomerInvoiceAppDbContext> options)
        : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // ✅ Use constants from Domain.Shared (NOT a duplicate file)
        builder.Entity<Customer>(b =>
        {
            b.ToTable(CustomerInvoiceAppConsts.DbTablePrefix + "Customers", CustomerInvoiceAppConsts.DbSchema);
            b.ConfigureByConvention();
            
            b.Property(x => x.Name).IsRequired().HasMaxLength(100);
            b.Property(x => x.Email).IsRequired().HasMaxLength(256);
            b.Property(x => x.PhoneNumber).HasMaxLength(20);
            b.Property(x => x.Address).HasMaxLength(500);
            b.Property(x => x.TaxNumber).HasMaxLength(50);
        });

        builder.Entity<Invoice>(b =>
        {
            b.ToTable(CustomerInvoiceAppConsts.DbTablePrefix + "Invoices", CustomerInvoiceAppConsts.DbSchema);
            b.ConfigureByConvention();
            
            b.Property(x => x.InvoiceDate).IsRequired();
            b.Property(x => x.DueDate).IsRequired();
            b.Property(x => x.Status).IsRequired();
            
            b.HasMany(x => x.LineItems)
                .WithOne()
                .HasForeignKey(x => x.InvoiceId)
                .IsRequired()
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<LineItem>(b =>
        {
            b.ToTable(CustomerInvoiceAppConsts.DbTablePrefix + "LineItems", CustomerInvoiceAppConsts.DbSchema);
            b.ConfigureByConvention();
            
            b.Property(x => x.Description).IsRequired().HasMaxLength(500);
            b.Property(x => x.Quantity).IsRequired();
            b.Property(x => x.UnitPrice)
                .IsRequired()
                .HasColumnType("decimal(18,2)");
        });
    }
}