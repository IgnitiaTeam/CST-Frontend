import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, finalize, of } from 'rxjs';
import { environment } from '../../../environments/environment';

import { BookingStep1Component } from './booking-step1/booking-step1.component';
import { BookingStep2Component } from './booking-step2/booking-step2.component';
import { BookingStep3Component } from './booking-step3/booking-step3.component';
import { BookingStep4Component } from './booking-step4/booking-step4.component';
import type { DetailsPayload } from './booking-step2/booking-step2.component';
import { FormsModule } from '@angular/forms';

type Step = 1 | 2 | 3 | 4;

@Component({
  selector: 'app-booking-wizard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    BookingStep1Component,
    BookingStep2Component,
    BookingStep3Component,
    BookingStep4Component
  ],
  templateUrl: './booking-wizard.component.html',
  styleUrl: './booking-wizard.component.css'
})
export class BookingWizardComponent implements OnInit {
  private readonly STEP2_SESSION_KEY = 'BOOKING_STEP2_DRAFT';

  currentStep: Step = 1;

  showId: number | null = null;

  selectedDate: Date | null = null;
  selectedTiming: any = null;
  selectedPlanetarium: any = null;
  selectedTheme: any = null;

  step2Complete = false;
  detailsPayload: DetailsPayload | null = null;

  /** Provisional booking reference returned from Step2 save API OR resume flow */
  bookingReference: string = '';

  /** used by step 4 highlight (online/counter) */
  paymentMethod: 'online' | 'counter' = 'online';

  bookingId = '';
  qrImage = '';

  // ── Resume & Pay state ───────────────────────────────────────────────────
  showResumeModal = false;
  resumeStep: 1 | 2 = 1;
  resumeInput = '';
  otpInput = '';
  resumeError = '';
  resumeLoading = false;

  resumeRefId = '';     // normalized REF... for payment init
  maskedMobile = '';
  otpResendTimer = 0;

  private _otpInterval: any;
  private _resumeServerOtp: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient
  ) {
    this.route.queryParamMap.subscribe(params => {
      const showIdStr = params.get('showId');
      this.showId = showIdStr ? Number(showIdStr) : null;
      if (!this.showId) this.router.navigate(['/']);
    });
  }

  ngOnInit(): void {
    const draft = this.loadStep2FromSession();
    if (draft) this.detailsPayload = draft; // NOTE: files won't be here (session can't store File)
  }

  goToStep(step: Step): void {
    if (step === 2 && !this.selectedTiming) return;
    if (step === 3 && !this.step2Complete) return;
    if (step === 4 && !this.bookingId) return;
    this.currentStep = step;
  }

  onStep1Completed(e: {
    selectedDate: Date;
    selectedTiming: any;
    selectedPlanetarium: any;
    selectedTheme: any;
  }): void {
    this.selectedDate = e.selectedDate;
    this.selectedTiming = e.selectedTiming;
    this.selectedPlanetarium = e.selectedPlanetarium;
    this.selectedTheme = e.selectedTheme;

    // reset later steps
    this.step2Complete = false;
    this.detailsPayload = null;
    this.clearStep2Session();

    // reset booking refs/ids
    this.bookingReference = '';
    this.bookingId = '';
    this.qrImage = '';
    this.paymentMethod = 'online';

    this.currentStep = 2;
  }

  // receives draft whenever Step2 is destroyed / proceed/save triggers draft emit
  onStep2DraftChange(payload: DetailsPayload): void {
    this.detailsPayload = payload;            // in-memory
    this.saveStep2ToSession(payload);         // session version (NO File objects)
  }

  /**
   * called when Step2 saved provisional booking to API successfully
   * moves wizard to Step3 (Payment)
   */
  onStep2Saved(e: { bookingReference: string }): void {
    this.step2Complete = true;
    this.bookingReference = (e?.bookingReference || '').trim();

    // IMPORTANT: keep detailsPayload so step4 can show summary
    // (your step4 HTML uses *ngIf="detailsPayload")
    // If you clear this.detailsPayload, step4 shows "Payment data not found".
    // so do NOT null it here.

    // reset final booking outputs (will be set after payment confirm)
    this.bookingId = '';
    this.qrImage = '';
    this.paymentMethod = 'online';

    this.currentStep = 3;
  }

  // ONLINE success: server returned redirectUrl => clear immediately
  onStep3BookingCreated(): void {
    // at this point step2 draft is not needed
    this.clearStep2Session();
    // optionally keep detailsPayload until confirmed (your call)
  }

  // CASH success: confirmed emitted => clear too
  onStep3Confirmed(e: { bookingId: string; paymentMethod: 'online' | 'counter'; qrImage?: string; }): void {
    this.bookingId = e.bookingId;
    this.paymentMethod = e.paymentMethod;
    this.qrImage = this.normalizeQrImage(e.qrImage);

    // once confirmed, provisional ref is no longer needed
    this.bookingReference = '';

    this.clearStep2Session();
    this.detailsPayload = null;

    this.currentStep = 4;
  }

  // ── Session storage draft ────────────────────────────────────────────────
  private saveStep2ToSession(payload: DetailsPayload): void {
    sessionStorage.setItem(this.STEP2_SESSION_KEY, JSON.stringify(this.stripFiles(payload)));
  }

  private loadStep2FromSession(): DetailsPayload | null {
    const raw = sessionStorage.getItem(this.STEP2_SESSION_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }

  private clearStep2Session(): void {
    sessionStorage.removeItem(this.STEP2_SESSION_KEY);
  }

  private stripFiles(payload: DetailsPayload): DetailsPayload {
    return {
      ...payload,
      childRows: (payload.childRows ?? []).map(r => ({ ...r, file: undefined })),
      studentRows: (payload.studentRows ?? []).map(r => ({ ...r, certFile: undefined })),
      divyangRows: (payload.divyangRows ?? []).map(r => ({ ...r, certFile: undefined })),
      groupInfo: { ...payload.groupInfo, certFile: undefined },
      contactForm: { ...payload.contactForm, idFile: undefined }
    };
  }

  // ── Resume & Pay methods ────────────────────────────────────────────────
  openResumeModal(): void {
    this.showResumeModal = true;
    this.resumeStep = 1;
    this.resumeInput = '';
    this.resumeError = '';
    this.otpInput = '';
    this.resumeRefId = '';
    this.maskedMobile = '';
    this._resumeServerOtp = null;

    clearInterval(this._otpInterval);
    this.otpResendTimer = 0;
  }

  closeResumeModal(): void {
    this.showResumeModal = false;
    clearInterval(this._otpInterval);
  }

  private _maskIndianMobile(phone: string): string {
    if (!phone || phone.length < 4) return 'your registered number';
    const last4 = phone.slice(-4);
    const masked = phone.slice(0, phone.length - 4).replace(/\d/g, '•');
    return `+91 ${masked}${last4}`;
  }

  getMaskedMobile(): string {
    return this.maskedMobile || 'your registered number';
  }

  sendResumeOtp(): void {
    const inputId = this.resumeInput.trim().toUpperCase();
    if (!inputId) {
      this.resumeError = 'Please enter a Reference ID.';
      return;
    }

    this.resumeError = '';
    this.resumeLoading = true;
    this._resumeServerOtp = null;

    const payload = { bookingIdRef: inputId };

    this.http.post<{
      exists: boolean;
      mobile?: string;
      bookingReference?: string;
      ticketId?: string | null;
      bookingStatus?: string;
      message?: string;
      otp?: string | number;
    }>(`${environment.apiBaseUrl}/api/full-bookings/check`, payload).pipe(
      finalize(() => (this.resumeLoading = false)),
      catchError(() => {
        this.resumeError = 'Unable to validate Reference ID right now.';
        return of(null);
      })
    ).subscribe(res => {
      if (!res) return;

      if (!res.exists) {
        this.resumeError = res.message || 'No pending booking found for this ID.';
        return;
      }

      // prefer REF from API
      const ref = String(res.bookingReference || inputId).trim().toUpperCase();
      this.resumeRefId = ref;
      this.bookingReference = ref;

      this.maskedMobile = res.mobile ? this._maskIndianMobile(res.mobile) : '';

      // store OTP from API response (frontend-only verify)
      const otpFromServer = (res.otp ?? '').toString().trim();
      if (!otpFromServer) {
        this.resumeError = 'OTP was not generated. Please try again.';
        return;
      }
      this._resumeServerOtp = otpFromServer;

      this.otpInput = '';
      this.resumeStep = 2;
      this._startOtpTimer();
    });
  }

  resendOtp(): void {
    if (this.otpResendTimer > 0) return;

    // same behavior as your full-booking code: just restart timer + clear otp/error
    this.otpInput = '';
    this.resumeError = '';
    this._startOtpTimer();

    // If you want real resend from backend: call sendResumeOtp() here instead.
    // this.sendResumeOtp();
  }

  private _startOtpTimer(): void {
    clearInterval(this._otpInterval);
    this.otpResendTimer = 30;

    this._otpInterval = setInterval(() => {
      this.otpResendTimer--;
      if (this.otpResendTimer <= 0) clearInterval(this._otpInterval);
    }, 1000);
  }

  verifyResumeOtp(): void {
    const otp = this.otpInput.trim();

    if (!otp) {
      this.resumeError = 'Please enter the OTP.';
      return;
    }

    if (!this._resumeServerOtp) {
      this.resumeError = 'OTP session expired. Please resend OTP.';
      return;
    }

    if (otp !== this._resumeServerOtp) {
      this.resumeError = 'Invalid OTP. Please try again.';
      return;
    }

    if (!this.resumeRefId || !this.resumeRefId.trim()) {
      this.resumeError = 'Session expired.';
      this.resumeStep = 1;
      return;
    }

    const resumeRef = this.resumeRefId.trim();

    this.resumeError = '';
    this.resumeLoading = true;

    this.http.get<any>(
      `${environment.apiBaseUrl}/api/payat-counter-bookings/show-counter-details/${encodeURIComponent(resumeRef)}`
    ).pipe(
      finalize(() => (this.resumeLoading = false)),
      catchError(() => {
        this.resumeError = 'Unable to fetch booking details.';
        return of(null);
      })
    ).subscribe(d => {
      if (!d) return;

      try {
        // highlight payment method based on server values
        const payType = String(d.paymentType ?? '').trim().toUpperCase();
        const bookingStatus = String(d.bookingStatus ?? '').trim().toUpperCase();

        if (payType === 'ONLINE') {
          this.paymentMethod = 'online';
        } else if (payType === 'CASH' || payType === 'COUNTER' || bookingStatus === 'PAYATCOUNTER') {
          this.paymentMethod = 'counter';
        } else {
          // default highlight like your old code
          this.paymentMethod = 'counter';
        }

        // booking reference is key for payment API
        const refFromApi = String(d.bookingIdRef ?? d.bookingReference ?? resumeRef).trim().toUpperCase();
        this.bookingReference = refFromApi || resumeRef;

        // restore minimum context for header
        const parsedDate = new Date(d.showDate);
        if (isNaN(parsedDate.getTime())) {
          this.resumeError = 'Invalid show date returned from server.';
          return;
        }
        this.selectedDate = parsedDate;

        // timing object for header
        const startTime = (d.startTime ?? '').toString().trim();
        this.selectedTiming = {
          id: null,
          time: startTime ? startTime : '-' // your sample has only startTime
        };

        // theme object for header + summary
        this.selectedTheme = {
          id: null,
          name: d.showName ?? '',
          showType: d.showType ?? '',
          showLanguage: d.showLanguage ?? ''
        };

        // planetarium for ticket step display
        this.selectedPlanetarium = { name: d.planetarium ?? '' };

        // Build a minimal DetailsPayload so payment step can show summary
        const child = Number(d.childTicket ?? 0) || 0;
        const student = Number(d.studentTicket ?? 0) || 0;
        const adult = Number(d.adultTicket ?? 0) || 0;
        const divyang = Number(d.divyangTicket ?? 0) || 0;

        const grandTotal = child + student + adult + divyang;
        const subtotal = Number(d.totalAmount ?? 0) || 0;

        this.detailsPayload = {
          selectedBookingType: {
            bookingKey: this._bookingKeyFromTitle(String(d.bookingType ?? '')),
            title: String(d.bookingType ?? ''),
            description: '',
            icon: ''
          } as any,
          counts: {
            childGeneral: child,
            childDivyang: 0,
            studentGeneral: student,
            studentDivyang: 0,
            adultGeneral: adult,
            adultDivyang: divyang
          },
          childRows: [],
          studentRows: [],
          divyangRows: [],
          groupInfo: {
            fullName: '',
            orgName: '',
            leaderName: '',
            mobile: String(d.mobile ?? ''),
            email: String(d.email ?? ''),
            address: String(d.address ?? ''),
            schoolName: String(d.schoolOrOrganizationName ?? ''),
            schoolAddress: '',
            docType: ''
          } as any,
          contactForm: {
            name: String(d.fullName ?? ''),
            email: String(d.email ?? ''),
            phone: String(d.mobile ?? ''),
            idType: '',
            idNumber: '',
            schoolName: '',
            address: String(d.address ?? ''),
            uploadDocType: '',
            qrImage: String(d.qrCode ?? '').toString().replace(/\s/g, '').trim(),
            ticketNo: String(d.ticketId ?? '').trim()
          } as any,
          responseData: {
            childFee: 0,
            divyangFee: 0,
            generalFee: 0,
            generalGroupFee: 0,
            studentFee: 0,
            studentGroupFee: 0,
            totalFee: 0,
            minStrength: 0
          },
          subtotal,
          grandTotal
        };

        // allow step 3
        this.step2Complete = true;

        // close modal
        this.showResumeModal = false;
        clearInterval(this._otpInterval);

        // go to Payment step (wizard step 3)
        this.currentStep = 3;
        
// if already confirmed, skip payment step when ONLINE (or when ticket is already generated)
if (bookingStatus === 'CONFIRMED') {
  // fill final ticket outputs if present
  const finalTicketId = String(d.ticketId ?? '').trim();
  if (finalTicketId) this.bookingId = finalTicketId;

  this.qrImage = this.normalizeQrImage(d.qrCode);

  // if paymentType says ONLINE, go straight to last step
  if (payType === 'ONLINE') {
    this.step2Complete = true;       // irrelevant now, but keep consistent
    this.showResumeModal = false;
    clearInterval(this._otpInterval);

    // ensure bookingId exists for step 4 guard
    if (!this.bookingId) this.bookingId = this.bookingReference || resumeRef;

    this.currentStep = 4;
    return;
  }

  // if confirmed but paymentType not ONLINE, still go to last step if we already got ticketId
  if (this.bookingId) {
    this.step2Complete = true;
    this.showResumeModal = false;
    clearInterval(this._otpInterval);
    this.currentStep = 4;
    return;
  }
}

// otherwise continue to payment step (pending or not online-confirmed)
this.step2Complete = true;
this.showResumeModal = false;
clearInterval(this._otpInterval);
this.currentStep = 3;

      } catch (e) {
        console.error('Resume restore failed:', e, d);
        this.resumeError = 'Unable to restore booking.';
      }
    });
  }

  /** maps bookingType title from API -> bookingKey used in step2/step4 UI */
  private _bookingKeyFromTitle(title: string): 'general' | 'general_group' | 'student_group' | 'student_group100' {
    const t = (title || '').toLowerCase();

    // adjust these rules to match your backend labels
    if (t.includes('general group')) return 'general_group';
    if (t.includes('student group 100')) return 'student_group100';
    if (t.includes('student group')) return 'student_group';

    return 'general';
  }

  private normalizeQrImage(qr: string | null | undefined): string {
  const v = (qr ?? '').toString().trim();
  if (!v) return '';

  // already a data URL
  if (v.startsWith('data:image/')) return v;

  // if it looks like plain base64, prefix it
  // (most QR APIs return PNG base64)
  const looksBase64 = /^[A-Za-z0-9+/=\s]+$/.test(v) && v.length > 100;
  if (looksBase64) return `data:image/png;base64,${v.replace(/\s/g, '')}`;

  // otherwise assume it's a normal URL
  return v;
}


}