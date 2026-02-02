using System;
using System.Linq;
using System.Threading.Tasks;
using CustomerInvoiceApp.Customers;
using CustomerInvoiceApp.Invoices;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Guids;
using Volo.Abp.MultiTenancy;
using Volo.Abp.Uow;

namespace CustomerInvoiceApp.DbMigrator.Data;

public class CustomerDataSeedContributor : IDataSeedContributor, ITransientDependency
{
    private readonly IRepository<Customer, Guid> _customerRepository;
    private readonly IRepository<Invoice, Guid> _invoiceRepository;
    private readonly IGuidGenerator _guidGenerator;
    private readonly ICurrentTenant _currentTenant;

    public CustomerDataSeedContributor(
        IRepository<Customer, Guid> customerRepository,
        IRepository<Invoice, Guid> invoiceRepository,
        IGuidGenerator guidGenerator,
        ICurrentTenant currentTenant)
    {
        _customerRepository = customerRepository;
        _invoiceRepository = invoiceRepository;
        _guidGenerator = guidGenerator;
        _currentTenant = currentTenant;
    }

    [UnitOfWork]
    public async Task SeedAsync(DataSeedContext context)
    {
        using (_currentTenant.Change(null)) // Host context
        {
            // Skip if customers already exist (prevents duplicate seeding)
            if (await _customerRepository.GetCountAsync() > 0)
            {
                return;
            }

            Console.WriteLine("\n=== SEEDING TEST DATA ===\n");

            // Create 3 customers
            var customers = new (int Id, string Name, string Email, string Phone, string Address)[]
            {
                (1, "Test Customer 1", "customer1@example.com", "+1-555-0001", "123 Main St, City A"),
                (2, "Test Customer 2", "customer2@example.com", "+1-555-0002", "456 Oak Ave, City B"),
                (3, "Test Customer 3", "customer3@example.com", "+1-555-0003", "789 Pine Rd, City C")
            };

            var customerEntities = new Customer[3];
            for (int i = 0; i < customers.Length; i++)
            {
                var customer = new Customer(
                    _guidGenerator.Create(),
                    customers[i].Name,
                    customers[i].Email,
                    customers[i].Phone,
                    customers[i].Address,
                    null
                );
                customerEntities[i] = await _customerRepository.InsertAsync(customer, autoSave: true);
                Console.WriteLine($"Customer Created: {customers[i].Id} - {customers[i].Name}");
            }

            // Create 2 invoices per customer (6 total)
            var invoiceConfigs = new[]
            {
                (InvoiceId: 1, CustomerIdx: 0, Amount: 250m),
                (InvoiceId: 2, CustomerIdx: 0, Amount: 400m),
                (InvoiceId: 3, CustomerIdx: 1, Amount: 250m),
                (InvoiceId: 4, CustomerIdx: 1, Amount: 400m),
                (InvoiceId: 5, CustomerIdx: 2, Amount: 250m),
                (InvoiceId: 6, CustomerIdx: 2, Amount: 400m)
            };

            foreach (var (invoiceId, customerIdx, amount) in invoiceConfigs)
            {
                var invoice = new Invoice(
                    id: _guidGenerator.Create(),
                    customerId: customerEntities[customerIdx].Id,
                    invoiceDate: DateTime.Now.AddDays(-invoiceId),
                    dueDate: DateTime.Now.AddDays(30 - invoiceId),
                    status: InvoiceStatus.Draft
                );

                if (amount == 250m)
                {
                    invoice.AddLineItem("Standard Service", 2, 125m);
                }
                else
                {
                    invoice.AddLineItem("Premium Service", 1, 300m);
                    invoice.AddLineItem("Support Fee", 1, 100m);
                }

                await _invoiceRepository.InsertAsync(invoice, autoSave: true);
                Console.WriteLine($"Invoice Created: {invoiceId} for Customer {customerIdx + 1} - Total Amount: {amount}");
            }

            Console.WriteLine("\nAll Customers in Database:");
            var allCustomers = (await _customerRepository.GetListAsync())
                .OrderBy(c => c.CreationTime)
                .ToList();

            for (int i = 0; i < allCustomers.Count; i++)
            {
                Console.WriteLine($" - {i + 1} : {allCustomers[i].Name} : {allCustomers[i].Email}");
            }

            Console.WriteLine("\n✅ Test complete. Check your database tables: Customers, Invoices, LineItems\n");
        }
    }
}