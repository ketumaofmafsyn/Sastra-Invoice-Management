using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.Application.Services;
using CustomerInvoiceApp.Invoices;
using CustomerInvoiceApp.Customers;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Guids;

namespace CustomerInvoiceApp.Invoices;

public class InvoiceAppService : ApplicationService, IInvoiceAppService
{
    private readonly IRepository<Invoice, Guid> _invoiceRepository;
    private readonly IRepository<Customer, Guid> _customerRepository;
    private readonly InvoiceMapper _mapper;
    private readonly IGuidGenerator _guidGenerator;

    public InvoiceAppService(
        IRepository<Invoice, Guid> invoiceRepository,
        IRepository<Customer, Guid> customerRepository,
        InvoiceMapper mapper,
        IGuidGenerator guidGenerator)
    {
        _invoiceRepository = invoiceRepository;
        _customerRepository = customerRepository;
        _mapper = mapper;
        _guidGenerator = guidGenerator;
    }

    public async Task<InvoiceDto> GetAsync(Guid id) => _mapper.Map(await _invoiceRepository.GetAsync(id));
    public async Task<List<InvoiceDto>> GetListAsync() => _mapper.Map(await _invoiceRepository.GetListAsync());

    public async Task<InvoiceDto> CreateAsync(CreateUpdateInvoiceDto input)
    {
        await _customerRepository.GetAsync(input.CustomerId);
        var invoice = new Invoice(
            _guidGenerator.Create(),
            input.CustomerId,
            input.InvoiceDate,
            input.DueDate,
            (InvoiceStatus)input.Status
        );
        
        foreach (var item in input.LineItems)
            invoice.AddLineItem(item.Description, item.Quantity, item.UnitPrice);
        
        return _mapper.Map(await _invoiceRepository.InsertAsync(invoice));
    }

    public async Task<InvoiceDto> UpdateAsync(Guid id, CreateUpdateInvoiceDto input)
    {
        var invoice = await _invoiceRepository.GetAsync(id);
        invoice.CustomerId = input.CustomerId;
        invoice.InvoiceDate = input.InvoiceDate;
        invoice.DueDate = input.DueDate;
        invoice.Status = (InvoiceStatus)input.Status;
        return _mapper.Map(await _invoiceRepository.UpdateAsync(invoice));
    }

    public async Task DeleteAsync(Guid id) => await _invoiceRepository.DeleteAsync(id);
}