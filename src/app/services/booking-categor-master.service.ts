import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface BookingCategory {
  categoryName: string;
  requiredDocument: string;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class BookingCategorMasterService {

  private apiUrl = environment.apiBaseUrl+'/api/booking-category-master';

  constructor(private http: HttpClient) {}

  // Method to save a booking category
  saveCategory(category: BookingCategory): Observable<BookingCategory> {
    return this.http.post<BookingCategory>(this.apiUrl, category);
  }

  // Optional: fetch all categories
  getAllCategories(): Observable<BookingCategory[]> {
    return this.http.get<BookingCategory[]>(this.apiUrl);
  }
}
