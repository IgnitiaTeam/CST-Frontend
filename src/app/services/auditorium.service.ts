import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuditoriumService {
  
 private apiUrl = environment.apiBaseUrl+'/api/auditoriums'; // 

// private apiUrlAud = 'http://localhost:8400/api/auditoriums/getAuditoriumListByPlanetorium';

  constructor(private http: HttpClient) {}

 // This Method Use Save Auditorium  Details
  addAuditorium(auditorium: any): Observable<any> {
    return this.http.post(this.apiUrl, auditorium);
  }

  // get Auditoriums Details After Save Data Displaye with Planetorium Name
  getAuditoriums(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/getResponse-details`);
  }

  // Update Auditorium Only Status
  updateAuditoriumStatus(payload: { auditoriumId: number, status: string }): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${payload.auditoriumId}/status`, payload);
    
  }

  
   // Get All  AuditoriumsByPlanetariumActive
  getAuditoriumsByPlanetariumActive(planetariumId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/planetarium/${planetariumId}`);
  }










 


  //  getAuditoriumsByPlanetarium(planetariumId: number): Observable<any[]> {
  //   return this.http.get<any[]>(`${this.apiUrlAud}?planetariumId=${planetariumId}`);
  // }


}
