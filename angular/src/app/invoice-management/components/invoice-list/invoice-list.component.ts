import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CustomerDto, CustomerService } from '@proxy/customers';
import { InvoiceDto, InvoiceService } from '@proxy/invoices';
import { HeaderComponent } from 'src/app/customer-management/components/header/header.component';

@Component({
  selector: 'app-invoice-list',
  templateUrl: './invoice-list.component.html',
  styleUrls: ['./invoice-list.component.scss'],
     imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    HeaderComponent
  ]
})
export class InvoiceListComponent implements OnInit {
  invoices: InvoiceDto[] = [];
  customers: Map<string, CustomerDto> = new Map();
  isLoading = false;

  constructor(
    private invoiceService: InvoiceService,
    private customerService: CustomerService,
    public router: Router
  ) {}

  ngOnInit() {
    this.loadInvoices();
  }

  loadInvoices() {
    this.isLoading = true;
    this.invoiceService.getList().subscribe({
      next: (result: InvoiceDto[]) => {
        this.invoices = result;
        this.loadCustomers();
      },
      error: () => {
        this.isLoading = false;
        alert('Failed to load invoices');
      }
    });
  }

  loadCustomers() {
    // Get unique customer IDs
    const customerIds = [...new Set(this.invoices.map(inv => inv.customerId))];
    
    // Load each customer
    const requests = customerIds.map(id => 
      this.customerService.get(id).toPromise()
    );

    Promise.all(requests).then(results => {
      results.forEach(customer => {
        if (customer) {
          this.customers.set(customer.id, customer);
        }
      });
      this.isLoading = false;
    }).catch(() => {
      this.isLoading = false;
    });
  }

  getCustomerName(customerId: string): string {
    return this.customers.get(customerId)?.name || 'Unknown Customer';
  }

  getStatusBadgeClass(status: number): string {
    const classes = {
      0: 'bg-secondary', // Draft
      1: 'bg-primary',   // Sent
      2: 'bg-success',   // Paid
      3: 'bg-warning',   // Overdue
      4: 'bg-danger'     // Cancelled
    };
    return classes[status as keyof typeof classes] || 'bg-secondary';
  }

  getStatusText(status: number): string {
    const texts = {
      0: 'Draft',
      1: 'Sent',
      2: 'Paid',
      3: 'Overdue',
      4: 'Cancelled'
    };
    return texts[status as keyof typeof texts] || 'Unknown';
  }

  getTotalAmount(invoice: InvoiceDto): number {
    return invoice.lineItems?.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0) || 0;
  }

   // ✅ Add navigation methods
  viewInvoice = (id: string) => this.router.navigate([`invoice-management/edit/${id}`]);
  createInvoice = () => this.router.navigate(['invoice-management/create']);
  
  deleteInvoice = (id: string) => {
    if (confirm('⚠️ Delete this invoice? This cannot be undone.')) {
      this.invoiceService.delete(id).subscribe({
        next: () => this.loadInvoices(),
        error: () => alert('Failed to delete invoice')
      });
    }
  };
}