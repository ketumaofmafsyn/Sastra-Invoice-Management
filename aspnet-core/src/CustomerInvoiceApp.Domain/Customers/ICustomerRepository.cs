using System;
using System.Threading.Tasks;
using Volo.Abp.Domain.Repositories;

namespace CustomerInvoiceApp.Customers
{
    public interface ICustomerRepository : IRepository<Customer, Guid>
    {
        Task<Customer> GetByEmailAsync(string email);
    }
}
