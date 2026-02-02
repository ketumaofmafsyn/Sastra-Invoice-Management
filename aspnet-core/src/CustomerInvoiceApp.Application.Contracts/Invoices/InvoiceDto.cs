using System;
using System.Collections.Generic;

namespace CustomerInvoiceApp.Invoices;

public class InvoiceDto
{
    public Guid Id { get; set; }
    public Guid CustomerId { get; set; }
    public DateTime InvoiceDate { get; set; }
    public DateTime DueDate { get; set; }
    public InvoiceStatusDto Status { get; set; }
    public List<LineItemDto> LineItems { get; set; } = new();
    public decimal TotalAmount { get; set; }
}