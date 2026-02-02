using System;
using System.Threading.Tasks;
using Volo.Abp.Domain.Repositories;

namespace CustomerInvoiceApp.Invoices
{
    public interface IInvoiceRepository : IRepository<Invoice, Guid>
    {
        Task<Invoice> GetByCustomerIdAsync(Guid customerId);
    }
}
