import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { InvoiceService, CreateUpdateInvoiceDto, InvoiceDto, InvoiceStatusDto } from '@proxy/invoices';
import { CustomerService, CustomerDto } from '@proxy/customers';
import { finalize } from 'rxjs';
import { HeaderComponent } from 'src/app/customer-management/components/header/header.component';

@Component({
  selector: 'app-invoice-modal',
  templateUrl: './invoice-modal.component.html',
  styleUrls: ['./invoice-modal.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    HeaderComponent
  ]
})
export class InvoiceModalComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  isEditMode = false;
  isLoading = false;
  pageTitle = 'Create Invoice';
  customers: CustomerDto[] = [];
  invoiceStatuses = [
    { value: InvoiceStatusDto.Draft, label: 'Draft' },
    { value: InvoiceStatusDto.Sent, label: 'Sent' },
    { value: InvoiceStatusDto.Paid, label: 'Paid' },
    { value: InvoiceStatusDto.Overdue, label: 'Overdue' },
    { value: InvoiceStatusDto.Cancelled, label: 'Cancelled' }
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private invoiceService: InvoiceService,
    private customerService: CustomerService
  ) {
    this.form = this.fb.group({
      customerId: ['', Validators.required],
      invoiceDate: ['', Validators.required],
      dueDate: ['', Validators.required],
      status: [InvoiceStatusDto.Draft, Validators.required],
      lineItems: this.fb.array([])
    });
  }

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.id;
    this.pageTitle = this.isEditMode ? 'Edit Invoice' : 'Create Invoice';
    
    this.loadCustomers();
    if (this.isEditMode) {
      this.loadInvoice();
    } else {
      // Add one empty line item by default for new invoices
      this.addLineItem();
    }
  }

  loadCustomers() {
    this.customerService.getList().subscribe({
      next: (customers: CustomerDto[]) => {
        this.customers = customers;
      },
      error: () => {
        alert('Failed to load customers');
      }
    });
  }

  loadInvoice() {
    this.isLoading = true;
    this.invoiceService.get(this.id!).subscribe({
      next: (invoice: InvoiceDto) => {
        this.form.patchValue({
          customerId: invoice.customerId,
          invoiceDate: new Date(invoice.invoiceDate).toISOString().split('T')[0],
          dueDate: new Date(invoice.dueDate).toISOString().split('T')[0],
          status: invoice.status
        });
        
        // Clear existing line items
        this.lineItems.clear();
        
        // Add line items from invoice
        invoice.lineItems?.forEach(item => {
          this.addLineItem(item.description, item.quantity, item.unitPrice);
        });
        
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        alert('Failed to load invoice details');
        this.router.navigate(['/invoice-management']);
      }
    });
  }

  get lineItems(): FormArray {
    return this.form.get('lineItems') as FormArray;
  }

  addLineItem(description: string = '', quantity: number = 1, unitPrice: number = 0) {
    const item = this.fb.group({
      description: [description, Validators.required],
      quantity: [quantity, [Validators.required, Validators.min(1)]],
      unitPrice: [unitPrice, [Validators.required, Validators.min(0.01)]]
    });
    this.lineItems.push(item);
  }

  removeLineItem(index: number) {
    if (this.lineItems.length > 1) {
      this.lineItems.removeAt(index);
    } else {
      alert('At least one line item is required');
    }
  }

  getLineItemTotal(index: number): number {
    const item = this.lineItems.at(index) as FormGroup;
    const quantity = item.get('quantity')?.value || 0;
    const unitPrice = item.get('unitPrice')?.value || 0;
    return quantity * unitPrice;
  }

  getInvoiceTotal(): number {
    const lineItems = this.lineItems;
    let total = 0;
    for (let i = 0; i < lineItems.length; i++) {
      total += this.getLineItemTotal(i);
    }
    return total;
  }

  save() {
    // ✅ VALIDATION: Check main form first
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      
      // ✅ VALIDATION: Check line items
      const lineItems = this.lineItems;
      let hasLineItemErrors = false;
      
      for (let i = 0; i < lineItems.length; i++) {
        const item = lineItems.at(i) as FormGroup;
        
        // Mark all controls in invalid line items as touched
        if (item.invalid) {
          hasLineItemErrors = true;
          Object.keys(item.controls).forEach(key => {
            item.get(key)?.markAsTouched();
          });
        }
      }
      
      // Show single consolidated error message
      if (hasLineItemErrors || this.form.get('customerId')?.invalid) {
        const errors: string[] = [];
        
        if (this.form.get('customerId')?.hasError('required')) {
          errors.push('• Please select a customer');
        }
        
        if (hasLineItemErrors) {
          errors.push('• Please fix errors in line items (check red fields)');
        }
        
        alert(`Validation errors:\n${errors.join('\n')}`);
      }
      
      return;
    }

    // ✅ PREPARE DTO
    this.isLoading = true;
    
    const lineItems = this.lineItems;
    const lineItemsData = [];
    
    for (let i = 0; i < lineItems.length; i++) {
      const item = lineItems.at(i) as FormGroup;
      lineItemsData.push({
        description: item.get('description')?.value,
        quantity: Number(item.get('quantity')?.value),
        unitPrice: Number(item.get('unitPrice')?.value)
      });
    }
    
    const dto: CreateUpdateInvoiceDto = {
      customerId: this.form.get('customerId')?.value,
      invoiceDate: this.form.get('invoiceDate')?.value,
      dueDate: this.form.get('dueDate')?.value,
      status: this.form.get('status')?.value,
      lineItems: lineItemsData
    };

    // ✅ API CALL
    const request$ = this.isEditMode 
      ? this.invoiceService.update(this.id!, dto)
      : this.invoiceService.create(dto);

    request$.pipe(
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: () => {
        const action = this.isEditMode ? 'updated' : 'created';
        alert(`✅ Invoice successfully ${action}!`);
        this.router.navigate(['/invoice-management']);
      },
      error: (err) => {
        console.error('API Error Details:', {
          status: err.status,
          message: err.message,
          error: err.error
        });
        
        const errorMsg = err?.error?.error?.message || 
                        err?.error?.message || 
                        err?.message || 
                        'Unknown error';
        
        alert(`❌ Failed to ${this.isEditMode ? 'update' : 'create'} invoice:\n${errorMsg}`);
      }
    });
  }

  cancel() {
    this.router.navigate(['/invoice-management']);
  }

  get f() { 
    return this.form.controls; 
  }
}