import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule,RouterLink,RouterOutlet, FormsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {

   private apiUrl = environment.apiBaseUrl + '/api';
 
  sidebarOpen = false;

  // ✅ show logged-in admin name
  adminName: string = '';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  // ✅ RUN ON PAGE LOAD
  ngOnInit() {
    const adminId = this.getAdminId();

    if (adminId) {
      this.http.get<any>(`${this.apiUrl}/role/${adminId}`)
        .subscribe({
          next: (res) => {
            this.adminName = res.name;
          },
          error: (err) => {
            console.error('Error fetching admin:', err);
          }
        });
    }
  }

  // ✅ EXTRACT adminId FROM JWT
  getAdminId(): number | null {
    const token = localStorage.getItem('authToken');
    if (!token) return null;

    try {
      const payload: any = JSON.parse(atob(token.split('.')[1]));
      return payload.adminId;
    } catch (e) {
      return null;
    }
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/super-admin']);
  }

  
}