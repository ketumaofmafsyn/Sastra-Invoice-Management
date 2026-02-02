import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { InvoiceDto } from './invoice-dto';
import { CreateUpdateInvoiceDto } from './create-update-invoice-dto';

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  private baseUrl = 'https://localhost:44391/api/app/invoice';

  constructor(private http: HttpClient) {}

  getList(): Observable<InvoiceDto[]> {
    return this.http.get<InvoiceDto[]>(this.baseUrl);
  }

  get(id: string): Observable<InvoiceDto> {
    return this.http.get<InvoiceDto>(`${this.baseUrl}/${id}`);
  }

  create(dto: CreateUpdateInvoiceDto): Observable<InvoiceDto> {
    return this.http.post<InvoiceDto>(this.baseUrl, dto);
  }

  update(id: string, dto: CreateUpdateInvoiceDto): Observable<InvoiceDto> {
    return this.http.put<InvoiceDto>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}