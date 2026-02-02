import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { InvoiceService, InvoiceDto, CreateUpdateInvoiceDto, InvoiceStatusDto, CustomerService, CustomerDto } from '@proxy';
import { finalize } from 'rxjs';
import { HeaderComponent } from 'src/app/customer-management/components/header/header.component';

@Component({
  selector: 'app-invoice-detail',
  templateUrl: './invoice-detail.component.html',
  styleUrls: ['./invoice-detail.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    HeaderComponent
  ]
})
export class InvoiceDetailComponent implements OnInit {
  invoiceId: string | null = null;
  invoice: InvoiceDto | null = null;
  form: FormGroup;
  isEditMode = false;
  isLoading = false;
  pageTitle = 'Invoice Details';
  customers: CustomerDto[] = [];
  invoiceStatuses = [
    { value: InvoiceStatusDto.Draft, label: 'Draft' },
    { value: InvoiceStatusDto.Sent, label: 'Sent' },
    { value: InvoiceStatusDto.Paid, label: 'Paid' },
    { value: InvoiceStatusDto.Overdue, label: 'Overdue' },
    { value: InvoiceStatusDto.Cancelled, label: 'Cancelled' }
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private invoiceService: InvoiceService,
    private customerService: CustomerService,
    private fb: FormBuilder
  ) {
    this.form = this.fb.group({
      customerId: [{ value: '', disabled: true }, Validators.required],
      invoiceDate: [{ value: '', disabled: true }, Validators.required],
      dueDate: [{ value: '', disabled: true }, Validators.required],
      status: [{ value: InvoiceStatusDto.Draft, disabled: true }, Validators.required],
      lineItems: this.fb.array([])
    });
  }

  ngOnInit() {
    this.invoiceId = this.route.snapshot.paramMap.get('id');
    this.loadCustomers();
    
    if (this.invoiceId) {
      this.loadInvoice();
    } else {
      this.isEditMode = true;
      this.pageTitle = 'Create New Invoice';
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
    this.invoiceService.get(this.invoiceId!).subscribe({
      next: (invoice: InvoiceDto) => {
        this.invoice = invoice;
        this.form.patchValue({
          customerId: invoice.customerId,
          invoiceDate: new Date(invoice.invoiceDate).toISOString().split('T')[0],
          dueDate: new Date(invoice.dueDate).toISOString().split('T')[0],
          status: invoice.status
        });
        
        // Clear and reload line items
        this.lineItems.clear();
        invoice.lineItems?.forEach(item => {
          this.addLineItem(item.description, item.quantity, item.unitPrice);
        });
        
        this.pageTitle = `Invoice #${invoice.id.substring(0, 8)}`;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        alert('Failed to load invoice details');
        this.router.navigate(['/invoices']);
      }
    });
  }

  get lineItems(): FormArray {
    return this.form.get('lineItems') as FormArray;
  }

  addLineItem(description: string = '', quantity: number = 1, unitPrice: number = 0) {
    const item = this.fb.group({
      description: [{ value: description, disabled: !this.isEditMode }, [Validators.required]],
      quantity: [{ value: quantity, disabled: !this.isEditMode }, [Validators.required, Validators.min(1)]],
      unitPrice: [{ value: unitPrice, disabled: !this.isEditMode }, [Validators.required, Validators.min(0.01)]]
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
    const item = this.lineItems.at(index);
    return (item.get('quantity')?.value || 0) * (item.get('unitPrice')?.value || 0);
  }

 getInvoiceTotal(): number {
  const lineItems = this.lineItems as FormArray; // ✅ Explicit cast
  return lineItems.controls.reduce((sum, item, index) => {
    return sum + this.getLineItemTotal(index);
  }, 0);
}

  toggleEditMode() {
  this.isEditMode = !this.isEditMode;
  
  // Toggle all form controls
  Object.keys(this.form.controls).forEach(key => {
    if (key !== 'lineItems') {
      const control = this.form.get(key);
      if (this.isEditMode) control?.enable();
      else control?.disable();
    }
  });
    
 // Toggle line items - ✅ Explicit cast
  const lineItems = this.lineItems as FormArray;
  lineItems.controls.forEach(item => {
    Object.keys((item as FormGroup).controls).forEach(key => {
      const control = item.get(key);
      if (this.isEditMode) control?.enable();
      else control?.disable();
    });
  });
    
   if (!this.isEditMode && this.invoice) {
    this.form.patchValue({
      customerId: this.invoice.customerId,
      invoiceDate: new Date(this.invoice.invoiceDate).toISOString().split('T')[0],
      dueDate: new Date(this.invoice.dueDate).toISOString().split('T')[0],
      status: this.invoice.status
    });
    
    this.lineItems.clear();
    this.invoice.lineItems?.forEach(item => {
      this.addLineItem(item.description, item.quantity, item.unitPrice);
    });
    }
  }

save() {
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    
    // Validate line items - ✅ Explicit cast
    let hasError = false;
    const lineItems = this.lineItems as FormArray;
    lineItems.controls.forEach((item, index) => {
      if (item.invalid) {
        hasError = true;
        console.error(`Line item ${index + 1} is invalid`, item.errors);
      }
    });
    
    if (hasError) {
      alert('Please fix errors in line items before submitting');
      return;
    }
    
    if (this.form.get('customerId')?.hasError('required')) {
      alert('Please select a customer');
      return;
    }
    
    return;
  }

  this.isLoading = true;
  const dto: CreateUpdateInvoiceDto = {
    ...this.form.getRawValue(),
    lineItems: (this.lineItems as FormArray).getRawValue().map((item: any) => ({ // ✅ Explicit cast
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice
    }))
  };

  const request$ = this.invoiceId
    ? this.invoiceService.update(this.invoiceId, dto)
    : this.invoiceService.create(dto);

  request$.pipe(finalize(() => this.isLoading = false)).subscribe({
    next: (updatedInvoice: InvoiceDto) => {
      this.invoice = updatedInvoice;
      this.form.patchValue({
        customerId: updatedInvoice.customerId,
        invoiceDate: new Date(updatedInvoice.invoiceDate).toISOString().split('T')[0],
        dueDate: new Date(updatedInvoice.dueDate).toISOString().split('T')[0],
        status: updatedInvoice.status
      });
      
      this.lineItems.clear();
      updatedInvoice.lineItems?.forEach(item => {
        this.addLineItem(item.description, item.quantity, item.unitPrice);
      });
      
      this.toggleEditMode();
      this.pageTitle = `Invoice #${updatedInvoice.id.substring(0, 8)}`;
      alert(`Invoice successfully ${this.invoiceId ? 'updated' : 'created'}!`);
    },
    error: (err) => {
      console.error('API Error:', err);
      alert(`Failed to ${this.invoiceId ? 'update' : 'create'} invoice`);
    }
  });
}

  cancel() {
    if (this.invoiceId && this.invoice) {
      this.toggleEditMode();
    } else {
      this.router.navigate(['/invoice-management']);
    }
  }

  delete() {
    if (!this.invoiceId) return;
    
    if (confirm('⚠️ Delete this invoice? This cannot be undone.')) {
      this.isLoading = true;
      this.invoiceService.delete(this.invoiceId).subscribe({
        next: () => {
          alert('Invoice deleted successfully!');
          this.router.navigate(['/invoice-management']);
        },
        error: () => {
          this.isLoading = false;
          alert('Failed to delete invoice');
        }
      });
    }
  }

  goBack() {
    this.router.navigate(['/invoice-management']);
  }

  getCustomerName(customerId: string): string {
    return this.customers.find(c => c.id === customerId)?.name || 'Unknown Customer';
  }

  getStatusBadgeClass(status: number): string {
    const classes = {
      0: 'bg-secondary',
      1: 'bg-primary',
      2: 'bg-success',
      3: 'bg-warning',
      4: 'bg-danger'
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

  get f() { return this.form.controls; }
}