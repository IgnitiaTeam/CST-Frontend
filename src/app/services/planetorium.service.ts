import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PlanetoriumService {
   private baseUrl =   environment.apiBaseUrl+'/api/planetariums';
 // private baseUrl = 'http://localhost:8400/api/planetariums';

  constructor(private http: HttpClient) { }

  
   //Get All ActivePlanetariums  list 
   getAllActivePlanetariums(): Observable<any[]> {
       return this.http.get<any[]>(`${this.baseUrl}/active`);
  }

  //  getPlanetoriums(): Observable<any[]> {
  //   return this.http.get<any[]>(this.baseUrl);
  // }


}
