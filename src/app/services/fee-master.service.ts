import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Fee } from '../models/fee-master-dto';
import { environment } from '../../environments/environment';


@Injectable({
  providedIn: 'root'
})


export class FeeMasterService {
 
   private showUrl = environment.apiBaseUrl+'/api/shows';

   private apiUrl = environment.apiBaseUrl+'/api/fee-configurations';

  constructor(private http: HttpClient) {}

    getShowAndWeekWisefee(categoryId: number): Observable<any[]> {
  return this.http.get<any[]>(`${this.apiUrl}/category-weekdays-fee/${categoryId}`);
  }

  getShowNames(): Observable<any[]> {
    return this.http.get<any[]>(this.showUrl);
  }

  getFees(): Observable<Fee[]> {
    return this.http.get<Fee[]>(`${this.apiUrl}/details`);
  }
    // Method to save fee data
  saveFee(feeData: any): Observable<any> {
    return this.http.post(this.apiUrl, feeData);
  }

    // Update ONLY status
  updateStatus(id: number, status: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/status`, { status });
  }
}
