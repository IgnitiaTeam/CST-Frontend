import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';


@Component({
  selector: 'app-daily-booking-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './daily-booking-report.component.html',
  styleUrl: './daily-booking-report.component.css'
})
export class DailyBookingReportComponent implements OnInit {

  selectedDate: string | null = null;
  selectedShowId: number | null = null;

  shows: any[] = [];
  reportData: any[] = [];

  // 👉 Change this if needed based on your environment
  
  ngOnInit(): void {
    this.loadShows();
  }

  // ✅ Load Shows for Dropdown
  loadShows() {
    fetch(`${environment.apiBaseUrl}/api/shows/fetch-show`)
      .then(res => res.json())
      .then(data => {
        this.shows = data;
      })
      .catch(err => {
        console.error('Error loading shows:', err);
      });
  }

  // ✅ Fetch Report Data
  fetchReport() {

    let url = `${environment.apiBaseUrl}/api/staff-bookings/reports/daily-bookings?`;

    const params: string[] = [];

    // 👉 Add showId if selected
    if (this.selectedShowId) {
      params.push(`showId=${this.selectedShowId}`);
    }

    // 👉 Add showDate if selected
    if (this.selectedDate) {
      params.push(`showDate=${this.selectedDate}`);
    }

    // 👉 Join params
    url += params.join('&');

    fetch(url)
      .then(res => res.json())
      .then(data => {
        this.reportData = data;
      })
      .catch(err => {
        console.error('Error fetching report:', err);
      });
  }
}