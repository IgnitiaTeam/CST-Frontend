import { Component } from '@angular/core';
import { BookingReport, BookingReportService } from '../../services/booking-report.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-booking-report',
  imports: [CommonModule, FormsModule],
  templateUrl: './booking-report.component.html',
  styleUrl: './booking-report.component.css'
})
export class BookingReportComponent {

  fromDate: string = '';
  toDate: string = '';
  paymentType: string = 'ALL';

  reportData: BookingReport[] = [];
  loading = false;

  constructor(private service: BookingReportService) {}

  getReport() {

    if (!this.fromDate || !this.toDate) {
      alert('Please select date range');
      return;
    }

    this.loading = true;

    this.service.getReport(this.fromDate, this.toDate, this.paymentType)
      .subscribe({
        next: (res) => {
          this.reportData = res;
          this.loading = false;
        },
        error: (err) => {
          console.error(err);
          this.loading = false;
        }
      });
  }

}
