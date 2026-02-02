import { Component, OnInit } from '@angular/core';
import { CustomerService, CustomerDto } from '@proxy/customers';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../header/header.component';

@Component({
  selector: 'app-customer-list',
  templateUrl: './customer-list.component.html',
  standalone: true,
  imports: [CommonModule, RouterModule,HeaderComponent],
   styleUrls: ['./customer-list.component.scss'],
})
export class CustomerListComponent implements OnInit {
  customers: CustomerDto[] = [];
  isLoading = false;

  constructor(
    private customerService: CustomerService,
    private router: Router
  ) {}

  ngOnInit() { 
    this.loadCustomers(); 
  }

  loadCustomers() {
    this.isLoading = true;
    this.customerService.getList().subscribe({
      next: (result: CustomerDto[]) => {
        this.customers = result;
        console.log('Returned Listing',result)
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        alert('Failed to load customers. Check backend is running!');
      }
    });
  }

  // ✅ Navigate to detail page
  viewCustomer = (id: string) => this.router.navigate([`customer-management/edit/${id}`]);
  createCustomer = () => this.router.navigate(['customer-management/create']);
  
  deleteCustomer = (id: string) => {
    if (confirm('⚠️ Delete this customer? This cannot be undone.')) {
      this.customerService.delete(id).subscribe({
        next: () => this.loadCustomers(),
        error: () => alert('Failed to delete customer')
      });
    }
  };
}