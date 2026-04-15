import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TransactionReport } from '../staff-dashboard/transaction-report/transaction-report.component';

export interface BookingReport {
  bookingId: number;
  ticketid: string;
  totalTickets: number;
  totalAmount: number;
  bookingStatus: string;
  bookingType: string;
  createdAt: string;
  showDate: string;
  bookingDate: string;
  paymentType: string;
  paymentStatus: string;
}


@Injectable({
  providedIn: 'root'
})
export class BookingReportService {

   private baseUrl = environment.apiBaseUrl+'/api/report';

  constructor(private http: HttpClient) {}

  getReport(fromDate: string, toDate: string, paymentType: string): Observable<BookingReport[]> {

    let params = new HttpParams()
      .set('fromDate', fromDate)
      .set('toDate', toDate)
      .set('paymentType', paymentType);

    return this.http.get<BookingReport[]>(`${this.baseUrl}/booking-report`, { params });
  }


getTransactionReport(fromDate?: string, toDate?: string): Observable<TransactionReport[]> {

  let params = new HttpParams();

  // ✅ Add only if present
  if (fromDate) {
    params = params.set('fromDate', fromDate);
  }

  if (toDate) {
    params = params.set('toDate', toDate);
  }

  return this.http.get<TransactionReport[]>(
    `${this.baseUrl}/transaction-report`,
    { params }
  );
}
}
