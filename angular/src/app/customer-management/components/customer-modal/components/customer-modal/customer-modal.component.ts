import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CustomerService, CreateUpdateCustomerDto, CustomerDto } from '@proxy/customers';
import { finalize } from 'rxjs';
import { HeaderComponent } from '../../../header/header.component';

@Component({
  selector: 'app-customer-modal',
  templateUrl: './customer-modal.component.html',
  styleUrls: ['./customer-modal.component.scss'],
  standalone: true,
    imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    HeaderComponent
  ]
})
export class CustomerModalComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  isEditMode = false;
  isLoading = false;
  pageTitle = 'Add Customer';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private customerService: CustomerService
  ) {
    // ✅ BUILD FORM WITH VALIDATORS
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(128)]],
      email: ['', [Validators.email]],
      phoneNumber: [''],
      address: [''],
      taxNumber: ['']
    });

    // ✅ DEBUG: Log form status changes
    this.form.valueChanges.subscribe(() => {
      console.log('Form Status:', this.form.status);
      console.log('Form Valid:', this.form.valid);
      console.log('Name Valid:', this.form.get('name')?.valid);
      console.log('Name Value:', this.form.get('name')?.value);
    });
  }

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.id;
    this.pageTitle = this.isEditMode ? 'Edit Customer' : 'Add Customer';
    
    if (this.isEditMode) {
      this.loadCustomer();
    }
  }

  loadCustomer() {
    this.isLoading = true;
    this.customerService.get(this.id!).subscribe({
      next: (customer: CustomerDto) => {
        this.form.patchValue(customer);
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        alert('Failed to load customer details');
        this.router.navigate(['/customers']);
      }
    });
  }

  save() {
    console.log('=== SUBMIT ATTEMPT ===');
    console.log('Form Status:', this.form.status);
    console.log('Form Valid:', this.form.valid);
    console.log('Form Value:', this.form.value);
    console.log('Name Control:', this.form.get('name'));
    console.log('Name Errors:', this.form.get('name')?.errors);
    
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      console.error('❌ Form is INVALID - Cannot submit!');
      
      // ✅ SHOW SPECIFIC ERROR TO USER
      const nameControl = this.form.get('name');
      if (nameControl?.hasError('required')) {
        alert('❌ Name is required! Please enter a customer name.');
      } else if (nameControl?.hasError('maxlength')) {
        alert('❌ Name is too long! Maximum 128 characters.');
      } else if (this.form.get('email')?.hasError('email')) {
        alert('❌ Invalid email format! Please enter a valid email.');
      }
      return;
    }

    console.log('✅ Form is VALID - Submitting...');
    this.isLoading = true;
    const dto: CreateUpdateCustomerDto = this.form.value;

    const request$ = this.isEditMode 
      ? this.customerService.update(this.id!, dto)
      : this.customerService.create(dto);

    request$.pipe(finalize(() => this.isLoading = false)).subscribe({
      next: () => {
        alert(`Customer successfully ${this.isEditMode ? 'updated' : 'created'}!`);
        this.router.navigate(['/customers']);
      },
      error: (err) => {
        console.error('API Error:', err);
        alert(`Failed to ${this.isEditMode ? 'update' : 'create'} customer`);
      }
    });
  }

  cancel() {
    this.router.navigate(['/customers']);
  }

  // ✅ DEBUG HELPER: Show form validity in template
  get debugInfo(): string {
    return `Valid: ${this.form.valid}, Status: ${this.form.status}, Name: "${this.form.get('name')?.value}"`;
  }

  get f() { return this.form.controls; }
}