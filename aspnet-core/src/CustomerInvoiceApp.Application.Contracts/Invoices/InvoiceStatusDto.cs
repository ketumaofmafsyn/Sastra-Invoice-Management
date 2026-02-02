namespace CustomerInvoiceApp.Invoices;

/// <summary>
/// DTO version of InvoiceStatus (separate from Domain enum)
/// </summary>
public enum InvoiceStatusDto
{
    Draft = 0,
    Sent = 1,
    Paid = 2,
    Overdue = 3,
    Cancelled = 4
}