import { InvoiceStatusDto } from './invoice-status-dto';
import { LineItemDto } from './line-item-dto';

export interface CreateUpdateInvoiceDto {
  customerId: string;
  invoiceDate: string;
  dueDate: string;
  status: InvoiceStatusDto;
  lineItems: LineItemDto[];
}
