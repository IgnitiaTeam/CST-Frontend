import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';


export interface ShowDetail {
  showTimeId: number;
  showName: string;
  description: string;
  durationMinutes: number;
  showType: string;
  showLanguage: string;
}

@Injectable({
  providedIn: 'root'
})
export class BookingTicketServiceService {

  private baseUrl = environment.apiBaseUrl + '/api'; // 

  constructor(private http: HttpClient) { }

  calculateFee(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/tickets-fee/calculate-fee`, data);
  }

  getBookingTypes() {
    return this.http.get<any[]>(`${this.baseUrl}/booking-types`);
  }

  getIdTypes(type: string) {
    return this.http.get<any[]>(`${this.baseUrl}/id-type/${type}`);
  }

  // getShowTime(): Observable<any[]> {
  //   return this.http.get<any[]>(`${this.baseUrl}/show-start-times/active`);
  // }
  getShowTime(date: string): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.baseUrl}/show-start-times/active/show-date?date=${date}`
    );
  }

  getShowDetailWithDateAndTime(showDate: string, timeId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/show-times/bookingdata-with-dateandtime?showDate=${showDate}&timeId=${timeId}`);
  }

  saveBookingDetail(booking: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/bookings`, booking);
  }

  saveBookingDetailnew(booking: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/staff-bookings/create`, booking);
  }

  failedPaymentDetail(bookingId: number): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/full-bookings/get-failed-details/${bookingId}`,
      {}
    );
  }
  checkStatusfailedPayment(merchantTxnNo: string): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}/staff-bookings/status?merchantTxn=${merchantTxnNo}`,
      {}
    );
  }

  retryPaymentLink(bookingId: number): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}/staff-bookings/retry-payment?bookingId=${bookingId}`,
      {}
    );
  }

  saveBookingReferenceDetail(booking: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/full-bookings/createRefrenceTicket`, booking);
  }

  saveProvisonalTikceBookingDetailnew(booking: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/payat-counter-bookings/create`, booking);
  }

  payementCollectAtStaffCounter(booking: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/payat-counter-bookings/payment-collection`, booking);
  }

  createOrder(booking: any) {
    return this.http.post<any>(`${this.baseUrl}/payment/create-order`, booking);
  }

  verifyPayment(data: any) {
    return this.http.post(`${this.baseUrl}/payment/verify`, data);
  }


  verifyPaymentStaffbooking(data: any) {
    return this.http.post(`${this.baseUrl}/payment/verify-staff-booking`, data);
  }


  getBookingDetails(bookingId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/staff-bookings/confirm-booking?data=${bookingId}`);
  }

  getProvisnalBookingDetails(bookingReference: String): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/payat-counter-bookings/details/${bookingReference}`);
  }

  getBookingById(bookingId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/payat-counter-bookings/${bookingId}`);
  }

  getCounterDetailById(bookingId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/payat-counter-bookings/show-counter-details/${bookingId}`);
  }
}


