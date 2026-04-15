import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize, catchError, of } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { DetailsPayload } from '../booking-step2/booking-step2.component';

type PaymentMethodUI = 'online' | 'cash';

@Component({
  selector: 'app-booking-step4',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking-step4.component.html',
  styleUrl: './booking-step4.component.css'
})
export class BookingStep4Component {
  @Input() selectedDate: Date = new Date();
  @Input() selectedTiming: any = null;
  @Input() selectedTheme: any = null;
  @Input() paymentMethod: 'online' | 'cash' = 'online';

  /** For summary rendering (existing design) */
  @Input() detailsPayload: DetailsPayload | null = null;

  /** ✅ Provisional reference from Step2 save API */
  @Input() bookingReference: string = '';

  @Output() back = new EventEmitter<void>();

  /**
   * emit when ONLINE init succeeded (redirect about to happen)
   * wizard clears step2 draft etc
   */
  @Output() bookingCreated = new EventEmitter<void>();

  /**
   * emit when CASH is confirmed and we have final bookingId (+ optional qrImage)
   */
  @Output() confirmed = new EventEmitter<{
    bookingId: string;
    paymentMethod: 'online' | 'counter';
    qrImage?: string;
  }>();

  // paymentMethod: PaymentMethodUI = 'online';

  saving = false;
  saveError = '';

  // ── summary getters (read from detailsPayload) ────────────────────────────
  get bookingTypeLabel(): string {
    return this.detailsPayload?.selectedBookingType?.title ?? '—';
  }
  get isGroupMode(): boolean {
    const k = this.detailsPayload?.selectedBookingType?.bookingKey;
    return k === 'general_group' || k === 'student_group' || k === 'student_group100';
  }
  get childTotal(): number {
    return this.detailsPayload?.counts?.childGeneral ?? 0;
  }
  get studentTotal(): number {
    return this.detailsPayload?.counts?.studentGeneral ?? 0;
  }
  get adultTotal(): number {
    return this.detailsPayload?.counts?.adultGeneral ?? 0;
  }
  get divyangTotal(): number {
    return this.detailsPayload?.counts?.adultDivyang ?? 0;
  }
  get grandTotal(): number {
    return this.detailsPayload?.grandTotal ?? 0;
  }
  get subtotal(): number {
    return this.detailsPayload?.subtotal ?? 0;
  }

  // ── main action ──────────────────────────────────────────────────────────
  confirmAndPay(): void {
    this.saveError = '';

    const bookingReference = (this.bookingReference || '').trim();
    if (!bookingReference) {
      this.saveError = 'Booking reference not found. Please go back and save details again.';
      return;
    }
    if (!this.selectedDate) {
      this.saveError = 'Date not found. Please go back and select date again.';
      return;
    }

    const paymentType = this.paymentMethod === 'cash' ? 'CASH' : 'ONLINE';

    // minimal payload (backend mainly uses bookingReference + paymentType)
    const ticketBookingMasterPayload: any = {
      bookingReference,
      showDate: this.toLocalDateString(this.selectedDate),
      bookingType: this.detailsPayload?.selectedBookingType?.title ?? null,
      bookingStatus: 'PENDING',
      totalAmount: this.subtotal,

      // optional fields (ok if null)
      fullName:
        this.detailsPayload?.selectedBookingType?.bookingKey === 'general'
          ? (this.detailsPayload?.contactForm?.name ?? null)
          : (this.detailsPayload?.groupInfo?.leaderName ||
             this.detailsPayload?.groupInfo?.fullName ||
             null),
      mobile:
        this.detailsPayload?.selectedBookingType?.bookingKey === 'general'
          ? (this.detailsPayload?.contactForm?.phone ?? null)
          : (this.detailsPayload?.groupInfo?.mobile ?? null),
      email:
        this.detailsPayload?.selectedBookingType?.bookingKey === 'general'
          ? (this.detailsPayload?.contactForm?.email ?? null)
          : (this.detailsPayload?.groupInfo?.email ?? null),
      address:
        this.detailsPayload?.selectedBookingType?.bookingKey === 'general'
          ? (this.detailsPayload?.contactForm?.address ?? null)
          : (this.detailsPayload?.groupInfo?.address ||
             this.detailsPayload?.groupInfo?.schoolAddress ||
             null),
      schoolOrOrganizationName:
        this.detailsPayload?.groupInfo?.schoolName ||
        this.detailsPayload?.groupInfo?.orgName ||
        null,

      paymentType // "CASH" | "ONLINE"
    };

    const fd = new FormData();
    fd.append(
      'ticketBookingMaster',
      new Blob([JSON.stringify(ticketBookingMasterPayload)], { type: 'application/json' })
    );

    this.saving = true;

    this.httpPostMarkTicket(fd)
      .pipe(finalize(() => (this.saving = false)))
      .subscribe(res => {
        if (!res) return;

        // ONLINE -> redirect
        if (res.status === 'ONLINE' && res.redirectUrl) {
          // this.bookingCreated.emit();
          window.location.href = res.redirectUrl;
          return;
        }

        // CASH -> fetch counter details and emit confirmed
        if (res.status === 'CASH') {
          this.fetchCounterDetailsAndEmit(bookingReference);
          return;
        }

        // fallback
        this.saveError = res?.message || 'Unexpected payment initiation response.';
      });
  }

  // ── HTTP helpers ──────────────────────────────────────────────────────────
  constructor(private http: HttpClient) {}

  private httpPostMarkTicket(fd: FormData) {
    return this.http
      .post<any>(
        `${environment.apiBaseUrl}/api/full-bookings/mark-ticket-and-online-collection`,
        fd
      )
      .pipe(
        catchError(err => {
          this.saveError = err?.error?.message || 'Unable to initiate payment.';
          return of(null);
        })
      );
  }

  private fetchCounterDetailsAndEmit(bookingReference: string): void {
    this.saving = true;

    this.http
      .get<any>(
        `${environment.apiBaseUrl}/api/payat-counter-bookings/show-counter-details/${encodeURIComponent(
          bookingReference
        )}`
      )
      .pipe(
        finalize(() => (this.saving = false)),
        catchError(err => {
          this.saveError = err?.error?.message || 'Unable to fetch counter booking details.';
          return of(null);
        })
      )
      .subscribe(d => {
        if (!d) return;

        const ticketId = (d.ticketId || bookingReference || '').toString().trim();
        const qrImage = d.qrCode || '';

        this.confirmed.emit({
          bookingId: ticketId,
          paymentMethod: 'counter',
          qrImage: qrImage || undefined
        });
      });
  }

  // ── formatting helpers ───────────────────────────────────────────────────
  formatDate(date: Date): string {
    return date.toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  private toLocalDateString(d: Date): string {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  
}