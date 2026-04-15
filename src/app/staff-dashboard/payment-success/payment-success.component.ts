import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BookingTicketServiceService } from '../../services/booking-ticket-service.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-payment-success',
  imports:  [CommonModule, FormsModule],
  templateUrl: './payment-success.component.html',
  styleUrl: './payment-success.component.css'
})
export class PaymentSuccessComponent {

  encryptedData!: string;
  booking: any;
  loading: boolean = false;
  errorMessage: string = '';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private bookingService: BookingTicketServiceService
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {

      const data = params['data'];   // ✅ NEW PARAM

      console.log("Encrypted Data:", data);

      if (data) {
        this.encryptedData = data;
        this.getBookingDetails(data);
      } else {
        this.errorMessage = "Invalid ticket link";
        console.error("Encrypted data not found");
      }

    });
  }

  // ✅ CALL BACKEND WITH ENCRYPTED VALUE
  getBookingDetails(data: string) {
    this.loading = true;

    this.bookingService.getBookingDetails(data)
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          this.booking = Array.isArray(res) ? res[0] : res;
          console.log("Booking Data:", res);
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = "Invalid or expired ticket link";
          console.error(err);
        }
      });
  }

  // ✅ PRINT / DOWNLOAD
  downloadTicket(): void {
    window.print();
  }

  // ✅ RESEND EMAIL (you can integrate API later)
  resendEmail(): void {
    alert('E-ticket resent successfully');
  }

  // ✅ RESET / BACK
  resetBooking(): void {
    this.router.navigate(['/staff-dashboard/booking-dashbaord']);
  }

  // ✅ FORMAT DATE
  formatDate(d: Date | null): string {
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

}
