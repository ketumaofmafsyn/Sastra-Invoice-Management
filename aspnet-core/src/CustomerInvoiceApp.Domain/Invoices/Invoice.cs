using System;
using System.Collections.Generic;
using System.Linq;
using Volo.Abp.Domain.Entities.Auditing;

namespace CustomerInvoiceApp.Invoices;

public class Invoice : FullAuditedAggregateRoot<Guid>
{
    public Guid CustomerId { get; set; }
    public DateTime InvoiceDate { get; set; }
    public DateTime DueDate { get; set; }
    public InvoiceStatus Status { get; set; }
    
    public decimal TotalAmount => LineItems?.Sum(li => li.Quantity * li.UnitPrice) ?? 0;
    public List<LineItem> LineItems { get; private set; } = new();

    private Invoice() { }

    public Invoice(Guid id, Guid customerId, DateTime invoiceDate, DateTime dueDate, InvoiceStatus status)
        : base(id)
    {
        CustomerId = customerId;
        InvoiceDate = invoiceDate;
        DueDate = dueDate;
        Status = status;
    }

    public void AddLineItem(string description, int quantity, decimal unitPrice)
    {
        LineItems.Add(new LineItem(Guid.NewGuid(), Id, description, quantity, unitPrice));
    }
}