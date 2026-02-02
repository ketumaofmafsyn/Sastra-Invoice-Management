import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CustomerDto } from './customer-dto';
import { CreateUpdateCustomerDto } from './create-update-customer-dto';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private baseUrl = 'https://localhost:44391/api/app/customer';

  constructor(private http: HttpClient) {}

  getList(): Observable<CustomerDto[]> {
    return this.http.get<CustomerDto[]>(this.baseUrl);
  }

  get(id: string): Observable<CustomerDto> {
    return this.http.get<CustomerDto>(`${this.baseUrl}/${id}`);
  }

  create(dto: CreateUpdateCustomerDto): Observable<CustomerDto> {
    return this.http.post<CustomerDto>(this.baseUrl, dto);
  }

  update(id: string, dto: CreateUpdateCustomerDto): Observable<CustomerDto> {
    return this.http.put<CustomerDto>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}