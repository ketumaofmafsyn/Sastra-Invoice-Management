using System.Collections.Generic;
using CustomerInvoiceApp.Customers;
using Riok.Mapperly.Abstractions;
using Volo.Abp.DependencyInjection;
using Microsoft.Extensions.DependencyInjection; // ✅ REQUIRED

namespace CustomerInvoiceApp.Customers;

[Mapper]
[Dependency(ServiceLifetime.Singleton)]
public partial class CustomerMapper
{
    public partial CustomerDto Map(Customer customer);
    public partial List<CustomerDto> Map(List<Customer> customers);
}
