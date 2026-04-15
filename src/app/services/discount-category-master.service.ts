import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';


export interface DiscountCategory {
  categoryName: string;
  status: string;
}
@Injectable({
  providedIn: 'root'
})
export class DiscountCategoryMasterService {

private apiUrl = environment.apiBaseUrl+'/api/discount-category-master';

  constructor(private http: HttpClient) {}

  // Method to save a booking category
  saveCategory(category: DiscountCategory): Observable<DiscountCategory> {
    return this.http.post<DiscountCategory>(this.apiUrl, category);
  }

  // Optional: fetch all categories
  getAllCategories(): Observable<DiscountCategory[]> {
    return this.http.get<DiscountCategory[]>(this.apiUrl);
  }
}
