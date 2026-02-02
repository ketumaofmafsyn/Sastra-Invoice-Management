using CustomerInvoiceApp.Customers;
using CustomerInvoiceApp.Invoices;
using Microsoft.Extensions.DependencyInjection;
using Volo.Abp.Account;
using Volo.Abp.FeatureManagement;
using Volo.Abp.Identity;
using Volo.Abp.Modularity;
using Volo.Abp.PermissionManagement;
using Volo.Abp.SettingManagement;
using Volo.Abp.TenantManagement;
using Volo.Abp.Users;

namespace CustomerInvoiceApp;

[DependsOn(
    typeof(CustomerInvoiceAppDomainModule),
    typeof(CustomerInvoiceAppApplicationContractsModule),
    typeof(AbpAccountApplicationModule),
    typeof(AbpIdentityApplicationModule),
    typeof(AbpPermissionManagementApplicationModule),
    typeof(AbpFeatureManagementApplicationModule),
    typeof(AbpTenantManagementApplicationModule),
    typeof(AbpSettingManagementApplicationModule)
)]
public class CustomerInvoiceAppApplicationModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        // ✅ Register Mapperly mappers
        context.Services.AddSingleton<CustomerMapper>();
        context.Services.AddSingleton<InvoiceMapper>();
    }
}