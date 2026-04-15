import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CommonService {

  private apiUrl = environment.apiBaseUrl+'/api';
  //private apiUrl = 'http://localhost:8080/api/weekdays';

  constructor(private http: HttpClient) {}

    getWeekdays() {
    return this.http.get<any[]>(`${this.apiUrl}/weekdays`);
    }

    getFinancialYear() {
    return this.http.get<any[]>(`${this.apiUrl}/financial-year`);
    }

     getShowDimnesion() {
    return this.http.get<any[]>(`${this.apiUrl}/show-dimension`);
    }

    getShowLanguage() {
    return this.http.get<any[]>(`${this.apiUrl}/show-language`);
    }

     getShowCategories() {
    return this.http.get<any[]>(`${this.apiUrl}/show-categories`);
    }


  
}
