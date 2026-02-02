using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace CustomerInvoiceApp.Invoices;

public class CreateUpdateInvoiceDto
{
    [Required]
    public Guid CustomerId { get; set; }
    
    [Required]
    public DateTime InvoiceDate { get; set; }
    
    [Required]
    public DateTime DueDate { get; set; }
    
    [Required]
    public InvoiceStatusDto Status { get; set; }
    
    public List<LineItemDto> LineItems { get; set; } = new();
}