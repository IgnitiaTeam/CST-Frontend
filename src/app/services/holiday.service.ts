import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Holiday {

  holidayDate: string,
  holidayTypeCode: string,
  description: string;
  //holidayId?: number;
  // holidayDate: string;
  // description: string;
}
@Injectable({
  providedIn: 'root'
})
export class HolidayService {

  private apiUrlHolyDayTypes = environment.apiBaseUrl + '/api/holiday-types';

  private apiUrl = environment.apiBaseUrl + '/api/holidays';

  constructor(private http: HttpClient) { }

  getHolidayTypes(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrlHolyDayTypes);
  }

  deleteHoliday(id: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/${id}`, { responseType: 'text' });
  }

  addHoliday(holiday: any): Observable<any> {
    return this.http.post(this.apiUrl, holiday);
  }

    addUploadHoliday(holiday: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/upload`, holiday);
  }

  getHolidays(): Observable<any> {
    return this.http.get(this.apiUrl);
  }
}
