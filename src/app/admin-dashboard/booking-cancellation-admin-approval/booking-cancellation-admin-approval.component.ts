import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface TicketBookingMaster {
  bookingType: string;
  bookingId: number;
  ticketid: string | null;
  bookingDate: string | null;
  showDate: string | null;
  showTimeId: number;
  showId: number;
  seatsAllocated: number;
  bookingStatus: string;
  totalAmount: number;
  fullName: string;
  mobile: string;
  paymentType: string | null;
  cancelRequestedAt: string | null;
}

interface CancellationRequest {
  bookingId: string;
  ticketId: string;
  fullName: string;
  mobile: string;
  showDate: string;
  totalSeats: number;
  paidAmount: number;
  mode: string;
  requestedOn: string;
  status: 'pending' | 'approved';
  bookingType: string;
}

interface BookingDetail {
  ticketId?: string;
  ticketid?: string | null;
  bookingOn?: string;
  bookingReferenceDate?: string;
  bookingDate?: string;
  orderId?: string | null;
  paymentId?: string | null;
  fullName?: string;
  mobile?: string;
  email?: string;
  address?: string;
  bookingType?: string;
  schoolOrOrganizationName?: string;
  bookingStatus?: string;
  cancelRequestedAt?: string | null;
  showName?: string;
  showDate?: string;
  startTime?: string;
  showLanguage?: string;
  showType?: string;
  planetarium?: string;
  adultTicket?: string;
  studentTicket?: string;
  childTicket?: string;
  divyangTicket?: string;
  seatsAllocated?: string;
  totalTickets?: number;
  seatsNoAllocated?: string;
  totalAmount?: number;
  paymentType?: string;
  paymentStatus?: string;
  childrenDetails?: any[];
  studentDetails?: any[];
  divyangDetails?: any[];
  bookingReference?: string;
  bookingIdRef?: string;
  qrCode?: string;
  showTimeId?: number;
}

@Component({
  selector: 'app-booking-cancellation-admin-approval',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './booking-cancellation-admin-approval.component.html',
  styleUrl: './booking-cancellation-admin-approval.component.css'
})
export class BookingCancellationAdminApprovalComponent implements OnInit {

  private baseUrl = environment.apiBaseUrl+'/api';

  requests: CancellationRequest[] = [];
  toastMessage = '';
  toastVisible = false;
  isLoading = false;
  errorMessage = '';

  selectedBooking: BookingDetail | null = null;
  modalLoading = false;
  modalError = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadCancellationRequests();
  }

  loadCancellationRequests(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.http.get<TicketBookingMaster[]>(
      `${this.baseUrl}/booking-cancel/cancel-requests`
    ).subscribe({
      next: (data) => {
        if (!Array.isArray(data)) {
          this.errorMessage = 'Unexpected response format from server.';
          this.isLoading = false;
          return;
        }

        // ✅ IDs already returned by server
        const serverIds = new Set(data.map(b => String(b.bookingId)));

        // ✅ Read localStorage — only keep entries server hasn't returned yet
        const localPending: CancellationRequest[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (!key?.startsWith('cancel_request_')) continue;
          try {
            const item: CancellationRequest = JSON.parse(localStorage.getItem(key)!);
            if (serverIds.has(item.bookingId)) {
              // Server has it now — remove local copy
              localStorage.removeItem(key);
            } else {
              // Not in server yet — keep showing
              localPending.push(item);
            }
          } catch {
            localStorage.removeItem(key!);
          }
        }

        // ✅ Map server records — CANCELLED → approved, CANCEL_REQUESTED → pending
        const serverRequests: CancellationRequest[] = data.map(b => ({
          bookingId:   String(b.bookingId),
          ticketId:    b.ticketid ?? '—',
          fullName:    b.fullName ?? '—',
          mobile:      b.mobile ?? '—',
          showDate:    b.showDate ?? b.bookingDate ?? '—',
          totalSeats:  b.seatsAllocated ?? 0,
          paidAmount:  b.totalAmount ?? 0,
          mode:        b.paymentType ?? '—',
          requestedOn: b.cancelRequestedAt ?? b.bookingDate ?? '—',
          status:      b.bookingStatus === 'CANCELLED'
                         ? 'approved' as const
                         : 'pending' as const,
                     bookingType: b.bookingType
        }));

        // ✅ Server records first, then local-only pending ones
        this.requests = [...serverRequests, ...localPending];
        this.isLoading = false;
      },
      error: (err) => {
        // ✅ Server failed — still show localStorage entries
        const localPending: CancellationRequest[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (!key?.startsWith('cancel_request_')) continue;
          try {
            localPending.push(JSON.parse(localStorage.getItem(key)!));
          } catch {
            localStorage.removeItem(key!);
          }
        }
        this.requests = localPending;
        const status = err?.status ?? 'unknown';
        this.errorMessage = `Failed to load from server. Showing cached requests. (HTTP ${status})`;
        this.isLoading = false;
      }
    });
  }

  get pendingCount(): number {
    return this.requests.filter(r => r.status === 'pending').length;
  }

  get approvedCount(): number {
    return this.requests.filter(r => r.status === 'approved').length;
  }

  onViewClick(request: CancellationRequest): void {
    this.selectedBooking = null;
    this.modalLoading = true;
    this.modalError = '';

    this.http.get<any>(
      `${this.baseUrl}/booking-cancel/${request.bookingId}/details`
    ).subscribe({
      next: (full) => {
        const bookingRef: string | null = full.bookingReference ?? null;

        if (!bookingRef) {
          this.selectedBooking = this.mergeBookingData(request, full, null);
          this.modalLoading = false;
          return;
        }

        this.http.get<any>(
          `${this.baseUrl}/booking-cancel/show-counter-details/${bookingRef}`
        ).subscribe({
          next: (detail) => {
            this.selectedBooking = this.mergeBookingData(request, full, detail);
            this.modalLoading = false;
          },
          error: () => {
            this.selectedBooking = this.mergeBookingData(request, full, null);
            this.modalError = 'Some display details could not be loaded.';
            this.modalLoading = false;
          }
        });
      },
      error: (err) => {
        this.selectedBooking = {
          fullName:          request.fullName,
          mobile:            request.mobile,
          showDate:          request.showDate,
          totalAmount:       request.paidAmount,
          paymentType:       request.mode,
          cancelRequestedAt: request.requestedOn,
          bookingStatus:     'CANCEL_REQUESTED',
          childrenDetails:   [],
          studentDetails:    [],
          divyangDetails:    [],
        };
        const status = err?.status ?? 'unknown';
        this.modalError = `Could not load booking details (HTTP ${status}).`;
        this.modalLoading = false;
      }
    });
  }

  private mergeBookingData(
    listRow: CancellationRequest,
    full: any,
    detail: any | null
  ): BookingDetail {
    return {
      ...full,
      ...(detail ?? {}),
      fullName:                 full.fullName                 ?? listRow.fullName,
      mobile:                   full.mobile                   ?? listRow.mobile,
      email:                    full.email                    ?? null,
      address:                  full.address                  ?? null,
      bookingType:              full.bookingType              ?? null,
      schoolOrOrganizationName: full.schoolOrOrganizationName ?? detail?.schoolOrOrganizationName ?? '—',
      bookingStatus:            full.bookingStatus            ?? 'CANCEL_REQUESTED',
      cancelRequestedAt:        full.cancelRequestedAt        ?? listRow.requestedOn ?? null,
      showDate:                 full.showDate                 ?? listRow.showDate    ?? null,
      showName:                 detail?.showName              ?? '—',
      showLanguage:             detail?.showLanguage          ?? '—',
      showType:                 detail?.showType              ?? '—',
      startTime:                detail?.startTime             ?? '—',
      planetarium:              detail?.planetarium           ?? '—',
      adultTicket:              full.adultTicket              ?? detail?.adultTicket   ?? '—',
      childTicket:              full.childTicket              ?? detail?.childTicket   ?? '—',
      studentTicket:            full.studentTicket            ?? detail?.studentTicket ?? '—',
      divyangTicket:            full.divyangTicket            ?? detail?.divyangTicket ?? '—',
      totalTickets:             full.totalTickets             ?? listRow.totalSeats,
      seatsAllocated:           full.seatsAllocated           ?? null,
      seatsNoAllocated:         full.seatsNoAllocated         ?? null,
      totalAmount:              full.totalAmount              ?? listRow.paidAmount,
      paymentType:              full.paymentType              ?? listRow.mode ?? '—',
      paymentStatus:            full.paymentStatus            ?? null,
      childrenDetails:          full.childrenDetails          ?? [],
      studentDetails:           full.studentDetails           ?? [],
      divyangDetails:           full.divyangDetails           ?? [],
      ticketId:                 full.ticketId  ?? full.ticketid  ?? detail?.ticketId ?? null,
      ticketid:                 full.ticketid  ?? null,
      bookingReference:         full.bookingReference         ?? null,
      bookingIdRef:             detail?.bookingIdRef          ?? full.bookingReference ?? null,
      bookingOn:                detail?.bookingOn             ?? full.bookingReferenceDate ?? full.bookingDate ?? null,
      qrCode:                   full.qrCode                   ?? detail?.qrCode ?? null,
      orderId:                  full.orderId                  ?? null,
      paymentId:                full.paymentId                ?? null,
    };
  }

  closeModal(): void {
    this.selectedBooking = null;
    this.modalError = '';
    this.modalLoading = false;
  }

  onApprove(request: CancellationRequest): void {
    const confirmed = confirm(
      `Approve cancellation for Booking #${request.bookingId}?\nRefund of ₹${request.paidAmount} will be initiated.`
    );
    if (!confirmed) return;

    this.errorMessage = '';

    this.http.patch(
      `${this.baseUrl}/booking-cancel/${request.bookingId}/approve-cancel`, {}
    ).subscribe({
      next: () => {
        // ✅ Remove from localStorage on approval
        localStorage.removeItem(`cancel_request_${request.bookingId}`);

        const idx = this.requests.findIndex(r => r.bookingId === request.bookingId);
        if (idx !== -1) {
          this.requests[idx] = { ...this.requests[idx], status: 'approved' };
          this.requests = [...this.requests];
        }
        this.showToast(
          `Booking #${request.bookingId} approved. Refund of ₹${request.paidAmount} initiated.`
        );
      },
      error: (err) => {
        const status = err?.status ?? 'unknown';
        const msg = err?.error?.message ?? 'Server error';
        this.errorMessage = `Failed to approve #${request.bookingId}. (HTTP ${status}: ${msg})`;
      }
    });
  }

  showToast(msg: string): void {
    this.toastMessage = msg;
    this.toastVisible = true;
    setTimeout(() => { this.toastVisible = false; }, 4000);
  }
}
