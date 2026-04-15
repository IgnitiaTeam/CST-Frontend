import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-booking-step3',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './booking-step3.component.html',
  styleUrl: './booking-step3.component.css'
})
export class BookingStep3Component {
  @Input() bookingId: string = '';
  @Input() paymentMethod: 'online' | 'counter' = 'counter';
  @Input() qrImage: string = '';

  @Input() planetariumName: string = '';
  @Input() showName: string = '';
  @Input() showType: string = '';
  @Input() showLanguage: string = '';

  @Input() selectedDate: Date | null = null;
  @Input() selectedTimingText: string = '';

  constructor(private router: Router) {}

  formatDate(date: Date): string {
    return date.toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  downloadTicket(): void {
    window.print();
  }

  viewAllBookings(): void {
    this.router.navigate(['/bookings']);
  }

  
}