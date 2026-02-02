using System.ComponentModel.DataAnnotations;

namespace CustomerInvoiceApp.Customers;

public class CreateUpdateCustomerDto
{
    [Required] public string Name { get; set; }
    [EmailAddress] public string? Email { get; set; }
    [Phone] public string? PhoneNumber { get; set; }
    [StringLength(500)] public string? Address { get; set; } // ✅ MUST EXIST
    [StringLength(50)] public string? TaxNumber { get; set; } // ✅ MUST EXIST
}