import { Routes } from '@angular/router';
import { InvoiceListComponent } from './invoice-list/invoice-list.component';
import { InvoiceDetailComponent } from './invoice-detail/invoice-detail.component';
import { InvoiceModalComponent } from './invoice-modal/invoice-modal.component';



export const invoiceManagementRoutes: Routes = [
  {
    path: '',
    component: InvoiceListComponent,
    data: {
      requiredPolicy: 'CustomerInvoiceApp.InvoiceManagement.Default'
    }
  },
  {
    path: 'create',
    component: InvoiceModalComponent,
    data: {
      requiredPolicy: 'CustomerInvoiceApp.InvoiceManagement.Create'
    }
  },
  {
    path: 'edit/:id',
    component: InvoiceDetailComponent,
    data: {
      requiredPolicy: 'CustomerInvoiceApp.InvoiceManagement.Edit'
    }
  }
];
