import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CustomerService, CustomerDto, CreateUpdateCustomerDto } from '@proxy/customers';
import { HeaderComponent } from '../header/header.component';

@Component({
  selector: 'app-customer-detail',
  templateUrl: './customer-detail.component.html',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    HeaderComponent
  ],
   styleUrls: ['./customer-detail.component.scss'],
})
export class CustomerDetailComponent implements OnInit {
  customerId: string | null = null;
  customer: CustomerDto | null = null;
  form: FormGroup;
  isEditMode = false;
  isLoading = false;
  pageTitle = 'Customer Details';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private customerService: CustomerService,
    private fb: FormBuilder
  ) {
    this.form = this.fb.group({
      name: [{ value: '', disabled: true }, [Validators.required, Validators.maxLength(128)]],
      email: [{ value: '', disabled: true }, [Validators.email]],
      phoneNumber: [{ value: '', disabled: true }],
      address: [{ value: '', disabled: true }],
      taxNumber: [{ value: '', disabled: true }]
    });
  }

  ngOnInit() {
    this.customerId = this.route.snapshot.paramMap.get('id');
    
    if (this.customerId) {
      this.loadCustomer();
    } else {
      // Create new customer mode
      this.isEditMode = true;
      this.pageTitle = 'Create New Customer';
    }
  }

  loadCustomer() {
    this.isLoading = true;
    this.customerService.get(this.customerId!).subscribe({
      next: (customer: CustomerDto) => {
        this.customer = customer;
        this.form.patchValue(customer);
        this.pageTitle = `Customer: ${customer.name}`;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        alert('Failed to load customer details');
        this.router.navigate(['/customers']);
      }
    });
  }

  toggleEditMode() {
    this.isEditMode = !this.isEditMode;
    
    if (this.isEditMode) {
      // Enable form controls for editing
      this.form.controls['name'].enable();
      this.form.controls['email'].enable();
      this.form.controls['phoneNumber'].enable();
      this.form.controls['address'].enable();
      this.form.controls['taxNumber'].enable();
    } else {
      // Disable form controls for viewing
      this.form.controls['name'].disable();
      this.form.controls['email'].disable();
      this.form.controls['phoneNumber'].disable();
      this.form.controls['address'].disable();
      this.form.controls['taxNumber'].disable();
      
      // Reset to original values
      if (this.customer) {
        this.form.patchValue(this.customer);
      }
    }
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      if (this.form.get('name')?.hasError('required')) {
        alert('❌ Name is required!');
      }
      return;
    }

    this.isLoading = true;
    const dto: CreateUpdateCustomerDto = this.form.getRawValue(); // getRawValue to include disabled controls

    const request$ = this.customerId
      ? this.customerService.update(this.customerId, dto)
      : this.customerService.create(dto);

    request$.subscribe({
      next: (updatedCustomer: CustomerDto) => {
        this.customer = updatedCustomer;
        this.form.patchValue(updatedCustomer);
        this.toggleEditMode(); // Switch back to view mode
        this.pageTitle = `Customer: ${updatedCustomer.name}`;
        this.isLoading = false;
        alert(`Customer successfully ${this.customerId ? 'updated' : 'created'}!`);
      },
      error: (err) => {
        console.error('API Error:', err);
        this.isLoading = false;
        alert(`Failed to ${this.customerId ? 'update' : 'create'} customer`);
      }
    });
  }

  cancel() {
    if (this.customerId && this.customer) {
      // Reset form to original values
      this.form.patchValue(this.customer);
      this.toggleEditMode();
    } else {
      // New customer - go back to list
      this.router.navigate(['/customers']);
    }
  }

  delete() {
    if (!this.customerId) return;
    
    if (confirm('⚠️ Delete this customer? This cannot be undone.')) {
      this.isLoading = true;
      this.customerService.delete(this.customerId).subscribe({
        next: () => {
          alert('Customer deleted successfully!');
          this.router.navigate(['/customers']);
        },
        error: () => {
          this.isLoading = false;
          alert('Failed to delete customer');
        }
      });
    }
  }

  goBack() {
    this.router.navigate(['/customers']);
  }

  get f() { return this.form.controls; }
}