import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { JwtHelperService } from '@auth0/angular-jwt';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user: {};
    role: any;
    token: string;
    tokenType: string;
  };
}
@Injectable({
  providedIn: 'root'
})
export class AuthService {
 private apiUrl = environment.apiBaseUrl + '/api/auth';
  private jwtHelper = new JwtHelperService();

  constructor(private http: HttpClient, private router: Router) {}

  // ✅ LOGIN
  login(credentials: { email: string; password: string }): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(res => {
        if (res?.data?.token) {
          localStorage.setItem('authToken', res.data.token);
        }
      })
    );
  }

  // ✅ GET TOKEN
  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  // ✅ CHECK LOGIN + EXPIRY
  isLoggedIn(): boolean {
    const token = this.getToken();
    return !!token && !this.jwtHelper.isTokenExpired(token);
  }

  // ✅ GET ROLE FROM TOKEN
  getUserRole(): string | null {
    const token = this.getToken();
    if (!token) return null;

    const decoded = this.jwtHelper.decodeToken(token);
    return decoded?.role || null;
  }

  // ✅ ROLE BASED REDIRECT
  redirectByRole() {
    const role = this.getUserRole();

    if (role === 'SUPER_ADMIN') {
      this.router.navigate(['/admin-dashboard']);
    } else if (role === 'STAFF_AGENT') {
      this.router.navigate(['/staff-dashboard']);
    } else {
      this.router.navigate(['/unauthorized']);
    }
  }

  // ✅ LOGOUT
  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  getAdminId(): number | null {
  const token = this.getToken();
  if (!token) return null;

  const decoded: any = this.jwtHelper.decodeToken(token);
  return decoded?.adminId || null;
}
  
}
