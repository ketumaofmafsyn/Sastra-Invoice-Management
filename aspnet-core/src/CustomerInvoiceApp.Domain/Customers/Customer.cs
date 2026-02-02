using System;
using Volo.Abp.Domain.Entities.Auditing;

namespace CustomerInvoiceApp.Customers;

public class Customer : FullAuditedAggregateRoot<Guid>
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string? TaxNumber { get; set; }

    public Customer(Guid id, string name, string email, string phoneNumber, string address, string? taxNumber = null)
        : base(id)
    {
        Name = name;
        Email = email;
        PhoneNumber = phoneNumber;
        Address = address;
        TaxNumber = taxNumber;
    }

    protected Customer() { }
}
