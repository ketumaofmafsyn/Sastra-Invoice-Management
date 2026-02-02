using System;
using System.Collections.Generic;
using CustomerInvoiceApp.Invoices;
using Riok.Mapperly.Abstractions;

namespace CustomerInvoiceApp.Invoices;

[Mapper] // ✅ ONLY this attribute - NO [Dependency]
public partial class InvoiceMapper
{
    public partial InvoiceDto Map(Invoice invoice);
    public partial LineItemDto Map(LineItem lineItem);
    public partial List<InvoiceDto> Map(List<Invoice> invoices);
    public partial List<LineItemDto> Map(List<LineItem> lineItems);
}