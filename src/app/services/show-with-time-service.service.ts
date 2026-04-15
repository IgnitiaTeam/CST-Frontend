import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ShowWithTimeServiceService {
   private apiUrl =   environment.apiBaseUrl+'/api/shows-schedule-time';
  // private apiUrl = 'http://localhost:8400/api/shows-schedule-time'; // Replace with your API

  constructor(private http: HttpClient) {}

  updateStatus(id: number, status: string): Observable<any> {
    // PUT or PATCH depending on your backend
    return this.http.put(`${this.apiUrl}/${id}/status`, { status });
  }
}
