import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

interface ShowSchedule {
  id?: number;   
  showTime: string;
  status: string;
}

	interface ShowTimeSchedule {
  id?: number;   
  showId?: number;  
  timeId?: number;  
  showName: string;
  timeSlot: string;
  status: string;
}
@Injectable({
  providedIn: 'root'
})
export class ShowMasterTimeService {
   private baseUrl =   environment.apiBaseUrl+'/api/shows-schedule-time';
   // private baseUrl = 'http://localhost:8400/api/shows-schedule-time';

    private apiUrl = environment.apiBaseUrl+'/api/show-start-times';

     private apiUrl1 = environment.apiBaseUrl+'/api/shows';

  constructor(private http: HttpClient) {}

  getActiveShows(): Observable<ShowSchedule[]> {
    return this.http.get<ShowSchedule[]>(`${this.apiUrl}/active-times`);
  }


  getShows(): Observable<ShowSchedule[]> {
    return this.http.get<ShowSchedule[]>(this.apiUrl);
  }

  addShow(show: ShowSchedule): Observable<ShowSchedule> {
    return this.http.post<ShowSchedule>(this.apiUrl, show);
  }

  updateStatus(id: number, status: string): Observable<ShowSchedule> {
    return this.http.put<ShowSchedule>(`${this.apiUrl}/${id}`, { status });
  }


  getSaveShowTimes(): Observable<ShowTimeSchedule[]> {
    return this.http.get<ShowTimeSchedule[]>(this.baseUrl);
  }
  saveShowTimes(payload: any[]): Observable<any> {
  return this.http.post(this.baseUrl, payload);
  }

      getAllStartTimes(showId:number) {
    return this.http.get<any[]>(`${this.apiUrl1}/show-with-week-and-time/${showId}`);
    }
    // getAllStartTimes() {
    // return this.http.get<any[]>(`${this.apiUrl1}/all-show-with-week-and_time`);
    // }

}
