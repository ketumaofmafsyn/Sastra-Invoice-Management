using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.Application.Services;

namespace CustomerInvoiceApp.Invoices
{
    public interface IInvoiceAppService : IApplicationService
    {
        Task<InvoiceDto> GetAsync(Guid id);
        Task<List<InvoiceDto>> GetListAsync();
        Task<InvoiceDto> CreateAsync(CreateUpdateInvoiceDto input);
        Task<InvoiceDto> UpdateAsync(Guid id, CreateUpdateInvoiceDto input);
        Task DeleteAsync(Guid id);
    }
}
