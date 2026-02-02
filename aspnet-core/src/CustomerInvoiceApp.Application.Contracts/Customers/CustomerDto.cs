using System;

namespace CustomerInvoiceApp.Customers
{
    public class CustomerDto
    {
        public Guid Id { get; set; }         // entity primary key
        public string Name { get; set; }
        public string Email { get; set; }
        public string PhoneNumber { get; set; }
    }
}
