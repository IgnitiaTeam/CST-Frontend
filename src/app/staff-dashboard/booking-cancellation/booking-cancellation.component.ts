import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface Show {
  showId: number;
  showName: string;
  showCategory: string;
  status: string;
}

interface ShowTime {
  showTimeId: number;
  startTime: string;
}

interface Booking {
  bookingId: number;
  ticketid: string | null;
  showDate: string | null;
  showTimeId: number;
  showId: number;
  totalTickets: number;
  bookingStatus: string;
  totalAmount: number;
  fullName: string;
  mobile: string;
  paymentType: string | null;
  seatsAllocated: string | null;
  seatsNoAllocated: string | null;
  paymentStatus: string | null;
  showName: string;
  showCategory: string;
  showLanguage: string;
  showType: string;
  bookingType: string;
}

interface BookingDetail {
  address?: string;
  fullName?: string;
  seatsNoAllocated?: string;
  schoolOrOrganizationName?: string;
  email?: string;
  ticketId?: string;
  bookingOn?: string;
  planetarium?: string;
  seatsAllocated?: string;
  paymentType?: string;
  bookingType?: string;
  totalAmount?: number;
  mobile?: string;
  bookingStatus?: string;
  showDate?: string;
  showType?: string;
  startTime?: string;
  childTicket?: string;
  showName?: string;
  showLanguage?: string;
  studentTicket?: string;
  divyangTicket?: string;
  adultTicket?: string;
  qrCode?: string;
  bookingIdRef?: string;
  bookingId?: number;
  bookingDate?: string;
  showId?: number;
  showTimeId?: number;
  childrenDetails?: any[];
  studentDetails?: any[];
  divyangDetails?: any[];
  bookingReferenceDate?: string;
  bookingReference?: string;
  totalTickets?: number;
  paymentStatus?: string;
  orderId?: string | null;
  paymentId?: string | null;
  cancelRequestedAt?: string | null;
  ticketid?: string | null;
}

@Component({
  selector: 'app-booking-cancellation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking-cancellation.component.html',
  styleUrl: './booking-cancellation.component.css'
})
export class BookingCancellationComponent implements OnInit {

  private baseUrl = environment.apiBaseUrl+'/api';

  allShows: Show[] = [];
  availableTimes: ShowTime[] = [];

  selectedShowId: number | null = null;
  selectedDate: string = '';
  selectedShowTimeId: number | null = null;
  selectedStartTime: string = '';

  showTimeMap: Record<number, string> = {};
  showMap: Record<number, Show> = {};

  filteredBookings: Booking[] = [];

  isLoading = false;
  errorMessage = '';
  showTable = false;
  cancelSuccess = false;
  cancelledBookingId: number | null = null;

  selectedBooking: BookingDetail | null = null;
  modalLoading = false;
  modalError = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadShows();
    this.loadAllShowTimes();
    this.fetchBookings();
  }

  loadShows(): void {
    this.http.get<Show[]>(`${this.baseUrl}/shows/fetch-show`).subscribe({
      next: (data) => {
        this.allShows = data.filter(s => s.status === 'A');
        this.showMap = {};
        this.allShows.forEach(s => {
          this.showMap[Number(s.showId)] = s;
        });
      },
      error: () => {
        this.errorMessage = 'Failed to load shows.';
      }
    });
  }

  loadAllShowTimes(): void {
    this.http.get<ShowTime[]>(
      `${this.baseUrl}/booking-cancel/all-show-times`
    ).subscribe({
      next: (times) => {
        this.showTimeMap = {};
        times.forEach(t => {
          this.showTimeMap[Number(t.showTimeId)] = t.startTime;
        });
      },
      error: () => {}
    });
  }

  loadShowTimes(): void {
    if (!this.selectedShowId || !this.selectedDate) {
      this.availableTimes = [];
      this.selectedShowTimeId = null;
      this.selectedStartTime = '';
      return;
    }

    this.http.get<ShowTime[]>(
      `${this.baseUrl}/booking-cancel/show-times`,
      { params: { showId: String(this.selectedShowId), showDate: this.selectedDate } }
    ).subscribe({
      next: (times) => {
        this.availableTimes = times.map(t => ({
          showTimeId: Number(t.showTimeId),
          startTime: t.startTime
        }));
        this.selectedShowTimeId = null;
        this.selectedStartTime = '';
        this.availableTimes.forEach(t => {
          this.showTimeMap[t.showTimeId] = t.startTime;
        });
      },
      error: () => {
        this.availableTimes = [];
        this.errorMessage = 'Failed to load show times.';
      }
    });
  }

  fetchBookings(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.showTable = false;

    const params: Record<string, string> = {};
    if (this.selectedShowId != null)
      params['showId'] = String(this.selectedShowId);
    if (this.selectedDate?.trim())
      params['showDate'] = this.selectedDate;
    if (this.selectedShowTimeId != null && this.selectedShowTimeId !== 0)
      params['showTimeId'] = String(this.selectedShowTimeId);

    this.http.get<any[]>(
      `${this.baseUrl}/booking-cancel/all`, { params }
    ).subscribe({
      next: (data) => {
        if (!Array.isArray(data)) {
          this.errorMessage = 'Unexpected response format.';
          this.isLoading = false;
          return;
        }

        this.filteredBookings = data.map(b => {
          const seatsAllocated   = Number(b.seatsAllocated   ?? 0);
          const seatsNoAllocated = Number(b.seatsNoAllocated ?? 0);
          return {
            ...b,
            bookingId:        Number(b.bookingId),
            showId:           Number(b.showId),
            showTimeId:       Number(b.showTimeId),
            totalAmount:      Number(b.totalAmount),
            totalTickets:     seatsAllocated + seatsNoAllocated,
            seatsAllocated:   b.seatsAllocated,
            seatsNoAllocated: b.seatsNoAllocated,
            bookingType: b.bookingType,
          };
        });

        this.showTable = true;
        this.isLoading = false;
      },
      error: (err) => {
        const status = err?.status ?? 'unknown';
        const msg    = err?.error?.message ?? err?.message ?? 'Server error';
        this.errorMessage = `Failed to fetch bookings. (HTTP ${status}: ${msg})`;
        this.isLoading = false;
      }
    });
  }

  onShowChange(): void {
    this.selectedDate = '';
    this.selectedShowTimeId = null;
    this.selectedStartTime = '';
    this.availableTimes = [];
    this.fetchBookings();
  }

  onDateChange(): void {
    this.selectedShowTimeId = null;
    this.selectedStartTime = '';
    this.loadShowTimes();
    this.fetchBookings();
  }

  onTimeChange(): void {
    this.selectedShowTimeId = (this.selectedShowTimeId != null && this.selectedShowTimeId !== 0)
      ? Number(this.selectedShowTimeId)
      : null;
    this.selectedStartTime = this.selectedShowTimeId
      ? (this.showTimeMap[this.selectedShowTimeId] ?? '')
      : '';
    this.fetchBookings();
  }

  clearFilters(): void {
    this.selectedShowId = null;
    this.selectedDate = '';
    this.selectedShowTimeId = null;
    this.selectedStartTime = '';
    this.availableTimes = [];
    this.fetchBookings();
  }

  getShowTime(showTimeId: number): string {
    return this.showTimeMap[Number(showTimeId)] ?? '—';
  }

  getShowName(showId: number): string {
    return this.showMap[Number(showId)]?.showName ?? '—';
  }

  getShowCategory(showId: number): string {
    return this.showMap[Number(showId)]?.showCategory ?? '—';
  }

  isActive(booking: Booking): boolean {
    return booking.bookingStatus !== 'CANCELLED' &&
           booking.bookingStatus !== 'CANCEL_REQUESTED';
  }

  onViewClick(booking: Booking): void {
    this.selectedBooking = null;
    this.modalLoading = true;
    this.modalError = '';

    this.http.get<any>(
      `${this.baseUrl}/booking-cancel/${booking.bookingId}/details`
    ).subscribe({
      next: (full) => {
        const bookingRef: string | null = full.bookingReference ?? null;

        if (!bookingRef) {
          this.selectedBooking = this.mergeBookingData(booking, full, null);
          this.modalLoading = false;
          return;
        }

        this.http.get<any>(
          `${this.baseUrl}/booking-cancel/show-counter-details/${bookingRef}`
        ).subscribe({
          next: (detail) => {
            this.selectedBooking = this.mergeBookingData(booking, full, detail);
            this.modalLoading = false;
          },
          error: () => {
            this.selectedBooking = this.mergeBookingData(booking, full, null);
            this.modalError = 'Some display details could not be loaded.';
            this.modalLoading = false;
          }
        });
      },
      error: (err) => {
        this.selectedBooking = {
          ...booking,
          startTime:       this.getShowTime(booking.showTimeId),
          childrenDetails: [],
          studentDetails:  [],
          divyangDetails:  [],
        } as any;
        const status = err?.status ?? 'unknown';
        this.modalError = `Could not load booking details (HTTP ${status}).`;
        this.modalLoading = false;
      }
    });
  }

  private mergeBookingData(
    listRow: Booking,
    full: any,
    detail: any | null
  ): BookingDetail {
    return {
      ...full,
      ...(detail ?? {}),
      bookingId:                full.bookingId               ?? listRow.bookingId,
      bookingDate:              full.bookingDate              ?? null,
      bookingReference:         full.bookingReference         ?? null,
      cancelRequestedAt:        full.cancelRequestedAt        ?? null,
      childrenDetails:          full.childrenDetails          ?? [],
      studentDetails:           full.studentDetails           ?? [],
      divyangDetails:           full.divyangDetails           ?? [],
      paymentStatus:            full.paymentStatus            ?? listRow.paymentStatus ?? null,
      totalAmount:              full.totalAmount              ?? listRow.totalAmount,
      paymentType:              full.paymentType              ?? listRow.paymentType   ?? '—',
      bookingStatus:            full.bookingStatus            ?? listRow.bookingStatus,
      seatsAllocated:           full.seatsAllocated           ?? listRow.seatsAllocated   ?? null,
      seatsNoAllocated:         full.seatsNoAllocated         ?? listRow.seatsNoAllocated ?? null,
      fullName:                 full.fullName                 ?? listRow.fullName,
      mobile:                   full.mobile                   ?? listRow.mobile,
      email:                    full.email                    ?? null,
      address:                  full.address                  ?? null,
      bookingType:              full.bookingType              ?? null,
      schoolOrOrganizationName: full.schoolOrOrganizationName ?? detail?.schoolOrOrganizationName ?? '—',
      adultTicket:              full.adultTicket              ?? detail?.adultTicket   ?? '—',
      childTicket:              full.childTicket              ?? detail?.childTicket   ?? '—',
      studentTicket:            full.studentTicket            ?? detail?.studentTicket ?? '—',
      divyangTicket:            full.divyangTicket            ?? detail?.divyangTicket ?? '—',
      totalTickets:             full.totalTickets             ?? listRow.totalTickets,
      showDate:                 full.showDate                 ?? listRow.showDate      ?? null,
      showName:                 detail?.showName              ?? listRow.showName      ?? '—',
      showLanguage:             detail?.showLanguage          ?? listRow.showLanguage  ?? '—',
      showType:                 detail?.showType              ?? listRow.showType      ?? '—',
      ticketId:                 full.ticketId  ?? full.ticketid  ?? detail?.ticketId ?? null,
      ticketid:                 full.ticketid  ?? null,
      startTime:                detail?.startTime    ?? this.getShowTime(listRow.showTimeId),
      planetarium:              detail?.planetarium  ?? '—',
      bookingIdRef:             detail?.bookingIdRef ?? full.bookingReference ?? null,
      bookingOn:                detail?.bookingOn    ?? full.bookingReferenceDate ?? full.bookingDate ?? null,
      qrCode:                   full.qrCode          ?? detail?.qrCode ?? null,
    };
  }

  closeModal(): void {
    this.selectedBooking = null;
    this.modalError = '';
    this.modalLoading = false;
  }

  onCancelClick(booking: Booking): void {
    const confirmed = confirm(
      `Cancel booking #${booking.bookingId} for ${booking.fullName}?\nRefund will be processed in 5–7 working days.`
    );
    if (!confirmed) return;

    this.errorMessage = '';

    this.http.patch(
      `${this.baseUrl}/bookings/${booking.bookingId}/request-cancel`, {}
    ).subscribe({
      next: () => {
        // ✅ Update local array only — do NOT re-fetch (re-fetch removes it since server returns CONFIRMED only)
        const idx = this.filteredBookings.findIndex(b => b.bookingId === booking.bookingId);
        if (idx !== -1) {
          this.filteredBookings[idx] = {
            ...this.filteredBookings[idx],
            bookingStatus: 'CANCEL_REQUESTED'
          };
          this.filteredBookings = [...this.filteredBookings];
        }

        this.cancelledBookingId = booking.bookingId;
        this.cancelSuccess = true;

        // ✅ Persist to localStorage so admin page shows it even after refresh
        localStorage.setItem(
          `cancel_request_${booking.bookingId}`,
          JSON.stringify({
            bookingId:   String(booking.bookingId),
            ticketId:    booking.ticketid ?? '—',
            fullName:    booking.fullName,
            mobile:      booking.mobile,
            showDate:    booking.showDate ?? '—',
            totalSeats:  booking.totalTickets,
            paidAmount:  booking.totalAmount,
            mode:        booking.paymentType ?? '—',
            requestedOn: new Date().toISOString(),
            status:      'pending'
          })
        );

        setTimeout(() => {
          this.cancelSuccess = false;
          this.cancelledBookingId = null;
        }, 4000);

        // ✅ NO fetchBookings() here — that was removing the cancelled booking from view
      },
      error: (err) => {
        const status = err?.status ?? 'unknown';
        const msg = err?.error?.message ?? err?.message ?? 'Server error';
        this.errorMessage = `Failed to submit cancellation for #${booking.bookingId}. (HTTP ${status}: ${msg})`;
      }
    });
  }
}
