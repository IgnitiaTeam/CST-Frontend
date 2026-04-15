import { Component } from '@angular/core';
import { ActivatedRoute, Route, Router } from '@angular/router';
import { BookingTicketServiceService } from '../../services/booking-ticket-service.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-payment-failed',
  imports: [CommonModule, FormsModule],
  templateUrl: './payment-failed.component.html',
  styleUrl: './payment-failed.component.css'
})
export class PaymentFailedComponent {

 bookingId: string | null = null;
  bookingList: any[] = [];
  message: string = "Your payment could not be processed.";
  showTable: boolean = false;

  constructor(private route: ActivatedRoute, private router: Router,  private bookingService: BookingTicketServiceService ) {}

  ngOnInit(): void {
     this.showTable = false; 
    this.bookingId = this.route.snapshot.queryParamMap.get('bookingId');

    // Optional: read failure reason (if passed)
    const reason = this.route.snapshot.queryParamMap.get('reason');
    if (reason) {
      this.message = reason;
    }
  }

  goToDashboard() {
    this.router.navigate(['/staff-dashboard']);
  }

 checkStatus() {
  if (!this.bookingId) {
    this.message = 'Booking ID missing';
    return;
  }

  const id = Number(this.bookingId);

  if (!id || isNaN(id)) {
    this.message = 'Invalid Booking ID';
    return;
  }

  this.bookingService.failedPaymentDetail(id).subscribe({
    next: (res: any) => {
      console.log('Response:', res);
       this.showTable = true; 

      this.bookingList = Array.isArray(res) ? res : res.data || [];

      if (!this.bookingList.length) {
        this.message = 'No booking data found';
      }
    },
    error: err => {
      console.error('Error:', err);
      this.message = 'Something went wrong!';
    }
  });
}

checkStatusByBookingId(merchantTxnNo: string) {
  console.log(merchantTxnNo+'merchantTxnNo');
  this.bookingService.checkStatusfailedPayment(merchantTxnNo).subscribe({
    next: (res: any) => {
      console.log(res.redirectUrl+'res.redirectURL');
        if (res.redirectUrl) {
          window.location.href = res.redirectUrl;
        }
    },
    error: err => {
      console.error('Retry failed for booking', merchantTxnNo, err);
      this.message = 'Retry failed! Please try again.';
    }
  });
}

retryPayment() {
  if (this.bookingId) {
    const id = +this.bookingId; // ✅ convert string → number

    this.bookingService.retryPaymentLink(id).subscribe({
      next: (res: any) => {
        console.log('Response:', res);

        if (res.redirectURL) {
          window.location.href = res.redirectURL;
        }
      },
      error: err => {
        console.error('Retry failed', err);
        this.message = 'Retry failed! Please try again.';
      }
    });
  }
}

}
