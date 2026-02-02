import { Routes } from '@angular/router';
import { InvoiceDetailComponent } from './components/invoice-detail/invoice-detail.component';
import { InvoiceListComponent } from './components/invoice-list/invoice-list.component';
import { InvoiceModalComponent } from './components/invoice-modal/invoice-modal.component';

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
