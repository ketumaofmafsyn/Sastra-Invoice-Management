using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.Application.Services;
using CustomerInvoiceApp.Customers;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Guids;

namespace CustomerInvoiceApp.Customers;

public class CustomerAppService : ApplicationService, ICustomerAppService
{
    private readonly IRepository<Customer, Guid> _repository;
    private readonly CustomerMapper _mapper;
    private readonly IGuidGenerator _guidGenerator;

    public CustomerAppService(
        IRepository<Customer, Guid> repository,
        CustomerMapper mapper,
        IGuidGenerator guidGenerator)
    {
        _repository = repository;
        _mapper = mapper;
        _guidGenerator = guidGenerator;
    }

    public async Task<CustomerDto> GetAsync(Guid id) => _mapper.Map(await _repository.GetAsync(id));
    public async Task<List<CustomerDto>> GetListAsync() => _mapper.Map(await _repository.GetListAsync());

    public async Task<CustomerDto> CreateAsync(CreateUpdateCustomerDto input)
    {
        var customer = new Customer(
            _guidGenerator.Create(),
            input.Name,
            input.Email ?? string.Empty,
            input.PhoneNumber ?? string.Empty,
            input.Address ?? string.Empty,
            input.TaxNumber
        );
        return _mapper.Map(await _repository.InsertAsync(customer));
    }

    public async Task<CustomerDto> UpdateAsync(Guid id, CreateUpdateCustomerDto input)
    {
        var customer = await _repository.GetAsync(id);
        customer.Name = input.Name;
        customer.Email = input.Email ?? customer.Email;
        customer.PhoneNumber = input.PhoneNumber ?? customer.PhoneNumber;
        customer.Address = input.Address ?? customer.Address;
        customer.TaxNumber = input.TaxNumber;
        return _mapper.Map(await _repository.UpdateAsync(customer));
    }

    public async Task DeleteAsync(Guid id) => await _repository.DeleteAsync(id);
}