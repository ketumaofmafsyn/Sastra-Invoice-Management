using System;
using Volo.Abp.Domain.Entities;

namespace CustomerInvoiceApp.Invoices;

public class LineItem : Entity<Guid>
{
    public Guid InvoiceId { get; private set; }
    public string Description { get; private set; } = string.Empty;
    public int Quantity { get; private set; }
    public decimal UnitPrice { get; private set; }

    private LineItem() { }

    public LineItem(Guid id, Guid invoiceId, string description, int quantity, decimal unitPrice)
        : base(id)
    {
        InvoiceId = invoiceId;
        Description = description;
        Quantity = quantity;
        UnitPrice = unitPrice;
    }
}
