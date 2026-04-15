import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ShowTimeDTO } from '../models/show-time.dto';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';


export interface ShowTime {
  planetariumId: number | null;
  auditoriumId: number | null;
  showId: number | null;
  maxSeats: number | null;
  showDate: string;
  startTime: string;
  status: string;
}

// export interface ScheduleCheckResponse {
//   exists: boolean;
//   message: string;
//   data: any[];
// }


@Injectable({
  providedIn: 'root'
})


export class ManageShowTimeService {

 // private baseUrl =   environment.apiBaseUrl+'/api/planetariums';
  private savetimeUrl = environment.apiBaseUrl+'/api/show-times';
  private apiUrlPl = environment.apiBaseUrl+'/api/planetariums';
  private baseUrl = environment.apiBaseUrl+'/api/shows';
  private apiUrlAud = environment.apiBaseUrl+'/api/auditoriums/getAuditoriumListByPlanetorium';
  // private apiUrlShow = 'http://localhost:8400/api/show-times/save-details';
  //private apiUrlSchedule = 'http://localhost:8400/api/show-times/schedule';

  constructor(private http: HttpClient) { }

  getLastShowDate(): Observable<string> {
    // The backend returns "YYYY-MM-DD"
    return this.http.get<string>(`${this.savetimeUrl}/next-show-date`);
  }

  updateShowStatus(showId: number, status: string) {
    return this.http.patch(`${this.savetimeUrl}/${showId}/status`, { status }, { responseType: 'text' });
  }

  getShowAccDateAndTime(timeId: number, showDate: string): Observable<any> {
    const params = {
      timeId: timeId,
      showDate: showDate   // format: YYYY-MM-DD
    };
    return this.http.get(`${this.baseUrl}/schedule`, { params });
  }


  // -----------Saved Data----
  saveShow(show: any): Observable<any> {
    return this.http.post(this.baseUrl, show);
  }

  // Update Data------------

  updateShow(id: number, show: any) {
    return this.http.put(`${this.baseUrl}/${id}`, show);
  }
  //---------Delete DATA--
  deleteShow(id: number) {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
  //-----------
  saveShowTimeList(showList: any[]): Observable<any> {
    return this.http.post(`${this.savetimeUrl}/bulk`, showList);
  }

  // ----------------------------
  // Save / submit data
  // ----------------------------
  saveShowTime(showTime: ShowTime): Observable<any> {
    return this.http.post(this.savetimeUrl, showTime);
  }

  // ----------------------------
  // Dropdowns
  // ----------------------------
  getPlanetariums(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrlPl);
  }

  getAuditoriumsByPlanetarium(planetariumId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrlAud}?planetariumId=${planetariumId}`);
  }

  getAllShows(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl);
  }


   getShowFeeDetails(Id: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.savetimeUrl}/details/${Id}`);
  }

     showWeekAndTimeDetails(Id: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/full-details/${Id}`);
  }
  // ----------------------------
  // Show listing & filters
  // ----------------------------

  // checkSchedule(fromDate: string, toDate: string, selectedAuditoriumId: number): Observable<any[]> {
  //   const params = new HttpParams().set('fromDate', fromDate).set('toDate', toDate).set('selectedAuditoriumId', selectedAuditoriumId);
  //   return this.http.get<any[]>(`${this.savetimeUrl}/exists`, { params });
  // }

  // show.service.ts
checkShowTimeExists(showDate: string, startTime: string, showId: number,
  auditoriumId: number
): Observable<boolean> {
  const params = new HttpParams()
    .set('showDate', showDate)
    .set('startTime', startTime)
    .set('showId', showId)
    .set('auditoriumId', auditoriumId);

  return this.http.get<boolean>(
    `${this.savetimeUrl}/existsBySingle`,
    { params }
  );
}


  checkSchedule(
  fromDate: string,
  toDate: string,
  selectedAuditoriumId: number
): Observable<boolean> {

  const params = new HttpParams()
    .set('startDate', fromDate)
    .set('endDate', toDate)
    .set('auditoriumId', selectedAuditoriumId.toString());

  return this.http.get<boolean>(
    `${this.savetimeUrl}/exists`,
    { params }
  );
}

  getShows(fromDate: string, toDate: string, selectedAuditoriumId: number): Observable<any[]> {
    const params = new HttpParams().set('fromDate', fromDate).set('toDate', toDate).set('selectedAuditoriumId', selectedAuditoriumId);
    return this.http.get<any[]>(`${this.savetimeUrl}/schedule`, { params });
  }

  getShowTimes(): Observable<ShowTimeDTO[]> {
    return this.http.get<ShowTimeDTO[]>(`${this.savetimeUrl}/save-details`);
  }

}
