// full-booking.component.ts  — FULLY DYNAMIC (merged from booking-dashbaord)
import { Component, OnInit, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlanetoriumService } from '../services/planetorium.service';
import { BookingTicketServiceService } from '../services/booking-ticket-service.service';
import { AuditoriumService } from '../services/auditorium.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { catchError, finalize } from 'rxjs/operators';
import { of } from 'rxjs';

// ─── Interfaces ───────────────────────────────────────────────────────────────

/** API: /api/planetariums/active */
interface Planetarium {
  planetariumId: number;
  name: string;
  city: string;
  status: string;
  description: string;
  imagePath: string;
  established: string;
  state?:    string;
  capacity?: number;
  timing?:   string;
  features?: string[];
}

/** API: /api/show-start-times/active */
interface ShowTiming {
  id: number;
  showTime: string;
  status: string;
}

/** API: /api/show-times/bookingdata-with-dateandtime */
interface ShowSlot {
  showTimeId:      number;
  showName:        string;
  showType:        '2D' | '3D';
  showLanguage:    string;
  durationMinutes: number;
  remainseat:      number;
  maxSeats:        number;
  description:     string;
  // derived for UI
  id:         string;
  time:       string;
  seatsLeft:  number;
  totalSeats: number;
  // ui-aliases
  type?:     string;
  language?: string;
  price?:    number;
  duration?: string;
}

/** API: /api/auditoriums/planetarium/:id */
interface Auditorium {
  auditoriumId: number;
  name: string;
  capacity: number;
  status: string;
}

/** API: /api/tickets-fee/calculate-fee */
interface TicketFee {
  childFee:        number;
  divyangFee:      number;
  generalFee:      number;
  generalGroupFee: number;
  studentFee:      number;
  studentGroupFee: number;
  totalFee:        number;
  minStrength:     number;
}

/**
 * API: /api/booking-types
 * Shape from console log:
 * { icon, priority, id, description, title, bookingKey, range, visitorRange, ... }
 */
interface BookingTypeObj {
  id: number;
  bookingKey: string;   // 'general' | 'student_group' | 'student_group100' | 'general_group'
  title: string;
  description: string;
  icon: string;
  priority: number;
  range?: string;
  visitorRange?: string;
  minStrength?: number;
}

interface CalendarCell { date: Date | null; isPast: boolean; isToday: boolean; }

interface VisitorCounts {
  childGeneral:   number; childDivyang:   number;
  studentGeneral: number; studentDivyang: number;
  adultGeneral:   number; adultDivyang:   number;
}
interface ChildRow   { name: string; age: number | null; certNo: string; dob: string; file?: File; }
interface StudentRow { name: string; age: number | null; idType: string; idNumber: string; certFile?: File; }
interface AdultRow   { name: string; mobile: string; aadharNo: string; aadharFile?: File; }
interface DivyangRow { name: string; age: number | null; category: 'child' | 'student' | 'adult'; certFile?: File; }
interface ContactForm {
  name: string; email: string; phone: string; idType: string;
  address: string; uploadDocType: string; qrImage: string; ticketNo: string; idFile?: File;
}
interface GroupInfo {
  fullName: string; schoolName: string; schoolAddress: string;
  leaderName: string; orgName: string; address: string;
  mobile: string; email: string; docType: string; certFile?: File;
}

type RefCheckResponse = {
  exists: boolean;
  pendingPayment?: boolean;
  maskedMobile?: string;
  message?: string;
};

type SendOtpResponse = {
  success: boolean;
  maskedMobile?: string;
  message?: string;
};

type VerifyOtpResponse = {
  success: boolean;
  message?: string;
};

type PendingBookingDetailsResponse = {
  bookingId: string;
  seatNumbers?: string[];
  bookingTypeObj: any;      // ideally type this
  planetariumId: number;
  selectedSlot: any;
  selectedDate: string;

  counts: any;
  contactForm: any;
  groupInfo: any;

  childRows?: any[];
  studentRows?: any[];
  divyangRows?: any[];
};

export type PaymentMethod = 'online' | 'counter' | 'cash';

@Component({
  selector: 'app-full-booking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './full-booking.component.html',
  styleUrls: ['./full-booking.component.css']
})
export class FullBookingComponent implements OnInit {

  // ─── Step navigation ─────────────────────────────────────────────────────
  // 1=Planetarium | 2=Show & Time | 3=Details | 4=Payment | 5=Get Ticket
  currentStep = 1;

  // ══════════════════════════════════════════════════════════════
  // STEP 1 — PLANETARIUMS  (DYNAMIC from API)
  // ══════════════════════════════════════════════════════════════
  planetariums: Planetarium[] = [];
  planetariumsLoading = true;
  planetariumsError   = '';

  selectedPlanetariumObj: Planetarium | null = null;
  get selectedPlanetarium(): Planetarium {
    return this.selectedPlanetariumObj ?? this.planetariums[0] ?? ({} as Planetarium);
  }

  auditoriums: Auditorium[]         = [];
  selectedAuditorium: Auditorium | null = null;
  auditoriumsLoading = false;

  goToStep2PL(pl: Planetarium): void {
    this.selectedPlanetariumObj = pl;
    this.selectedAuditorium     = null;
    this.auditoriums            = [];
    this.selectedSlot           = null;
    this.daySchedule            = [];
    this.selectedTiming         = null;
    this.buildCalendar();

    this.auditoriumsLoading = true;
    this.auditoriumService.getAuditoriumsByPlanetariumActive(pl.planetariumId).subscribe({
      next: (data: any[]) => {
        this.auditoriums        = data;
        this.selectedAuditorium = data.length > 0 ? data[0] : null;
        this.auditoriumsLoading = false;
        this.loadShowTimings();
      },
      error: (err: any) => {
        console.error('loadAuditoriums error', err);
        this.auditoriumsLoading = false;
        this.loadShowTimings();
      }
    });

    this.currentStep = 2;
  }

  loadPlanetariums(): void {
    this.planetariumsLoading = true;
    this.planetariumsError   = '';
    this.planetoriumService.getAllActivePlanetariums().subscribe({
      next: (data: any[]) => {
        this.planetariums = data.map((p: any) => ({
          planetariumId: p.planetariumId,
          name:          p.name,
          city:          p.city,
          state:         'Uttar Pradesh',
          status:        p.status,
          description:   p.description,
          imagePath:     p.imagePath,
          established:   p.established,
          capacity:      100,
          timing:        '10:00 AM – 6:00 PM',
          features:      ['2D/3D Shows', 'Digital Projection', 'Science Park', 'Astronomy Workshops'],
        }));
        this.planetariumsLoading = false;
      },
      error: (err: any) => {
        console.error('loadPlanetariums error', err);
        this.planetariumsError   = 'Could not load planetariums. Please try again.';
        this.planetariumsLoading = false;
      }
    });
  }

  getPlanetariumImage(imagePath: string): string {
    if (!imagePath) return 'assets/img4.jpg';
    if (imagePath.startsWith('http')) return imagePath;
    return `http://172.16.1.31:8080/${imagePath}`;
  }

  // ══════════════════════════════════════════════════════════════
  // STEP 2 — CALENDAR + SHOW SLOTS  (DYNAMIC from API)
  // ══════════════════════════════════════════════════════════════
  selectedDate: Date    = new Date();
  selectedTiming: ShowTiming | null = null;
  selectedSlot:   ShowSlot   | null = null;

  weekDays      = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  calendarCells: CalendarCell[] = [];
  currentMonth: Date = new Date();

  showTimings: ShowTiming[] = [];
  daySchedule: ShowSlot[]   = [];
  showTimingsLoading = false;
  dayScheduleLoading = false;

  get monthLabel(): string {
    return this.currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' });
  }
  get selectedDateLabel(): string {
    return this.selectedDate.toLocaleString('default', {
      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
    });
  }

  buildCalendar(): void {
    const year = this.currentMonth.getFullYear(), month = this.currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date(); today.setHours(0, 0, 0, 0);
    this.calendarCells = [];
    for (let i = 0; i < firstDay; i++)
      this.calendarCells.push({ date: null, isPast: false, isToday: false });
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      this.calendarCells.push({ date, isPast: date < today, isToday: date.getTime() === today.getTime() });
    }
  }

  prevMonth(): void {
    this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() - 1, 1);
    this.buildCalendar();
  }
  nextMonth(): void {
    this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, 1);
    this.buildCalendar();
  }
  isSameDay(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() &&
           a.getMonth()    === b.getMonth()    &&
           a.getDate()     === b.getDate();
  }

  selectDate(date: Date): void {
    this.selectedDate   = date;
    this.selectedSlot   = null;
    this.selectedTiming = null;
    this.daySchedule    = [];
    this.buildCalendar();
    this.loadShowTimings();
  }

  loadShowTimings(): void {
    this.showTimingsLoading = true;

     console.log(this.selectedDate + "loadShowTimings" + this.selectedTiming);
    if (!this.selectedDate) return;

    const year = this.selectedDate.getFullYear();
    const month = String(this.selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(this.selectedDate.getDate()).padStart(2, '0');

    const formattedDate = `${year}-${month}-${day}`;
    console.log(formattedDate); // "2026-02-21"
    this.bookingService.getShowTime(formattedDate).subscribe({
      next: (data: any[]) => {
        const now     = new Date();
        const sel     = this.selectedDate;
        const isToday = sel &&
          sel.getDate()     === now.getDate()     &&
          sel.getMonth()    === now.getMonth()    &&
          sel.getFullYear() === now.getFullYear();

        this.showTimings = data
          .filter((item: any) => item.status === 'ACTIVE')
          .filter((item: any) => {
            if (!isToday) return true;
            return this.convertToDateTime(item.showTime) > now;
          });

        this.showTimingsLoading = false;
      },
      error: (err: any) => {
        console.error('loadShowTimings error', err);
        this.showTimingsLoading = false;
      }
    });
  }

  private convertToDateTime(timeStr: string): Date {
    const now = new Date();
    const [time, modifier] = timeStr.trim().split(' ');
    let [hours, minutes]   = time.split(':').map(Number);
    if (modifier?.toLowerCase() === 'pm' && hours !== 12) hours += 12;
    if (modifier?.toLowerCase() === 'am' && hours === 12) hours  = 0;
    const d = new Date(now);
    d.setHours(hours, minutes, 0, 0);
    return d;
  }

  selectTiming(timing: ShowTiming): void {
    this.selectedTiming = timing;
    this.selectedSlot   = null;
    this.loadShowsForTiming();
  }

  loadShowsForTiming(): void {
    if (!this.selectedDate || !this.selectedTiming) return;

    const year  = this.selectedDate.getFullYear();
    const month = String(this.selectedDate.getMonth() + 1).padStart(2, '0');
    const day   = String(this.selectedDate.getDate()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;
    const timeId        = this.selectedTiming.id;

    this.dayScheduleLoading = true;
    this.bookingService.getShowDetailWithDateAndTime(formattedDate, timeId).subscribe({
      next: (data: any[]) => {
        this.daySchedule = data.map((item: any) => ({
          id:              `${formattedDate}-${timeId}-${item.showTimeId}`,
          showTimeId:      item.showTimeId,
          showName:        item.showName,
          showType:        item.showType,
          showLanguage:    item.showLanguage,
          durationMinutes: item.durationMinutes,
          remainseat:      item.remainseat,
          maxSeats:        item.maxSeats,
          description:     item.description,
          time:            this.selectedTiming!.showTime,
          seatsLeft:       item.remainseat,
          totalSeats:      item.maxSeats,
          type:     item.showType,
          language: item.showLanguage,
          price:    0,
          duration: `${item.durationMinutes} mins`,
        }));
        this.dayScheduleLoading = false;

        if (this.daySchedule.length > 0) {
          this.selectedSlot = this.daySchedule[0];
          this.calculateFee();
        } else {
          this.selectedSlot = null;
        }
      },
      error: (err: any) => {
        console.error('loadShowsForTiming error', err);
        this.dayScheduleLoading = false;
      }
    });
  }

  selectSlot(slot: ShowSlot): void {
    this.selectedSlot = slot;
    this.calculateFee();
  }

  getSeatStatus(left: number, total: number): 'high' | 'medium' | 'low' {
    const pct = total > 0 ? (left / total) * 100 : 0;
    if (pct > 50) return 'high';
    if (pct > 20) return 'medium';
    return 'low';
  }

  goToStep3(): void { if (this.selectedSlot) this.currentStep = 3; }

  // ══════════════════════════════════════════════════════════════
  // DYNAMIC FEE — from API
  // ══════════════════════════════════════════════════════════════
  responseData!: TicketFee;

  calculateFee(): void {
    if (!this.selectedSlot?.showTimeId || !this.selectedBookingTypeObj?.id) return;

    const payload = {
      p1: this.selectedSlot.showTimeId,
      p2: this.selectedBookingTypeObj.id,
      p3: 1, p4: 1, p5: 1, p6: 1, p7: 1, p8: 1
    };

    this.bookingService.calculateFee(payload).subscribe({
      next: (res: any) => {
        this.responseData = {
          childFee:        res.childFee        ?? 0,
          divyangFee:      res.divyangFee      ?? 0,
          generalFee:      res.generalFee      ?? 0,
          generalGroupFee: res.generalGroupFee ?? 0,
          studentFee:      res.studentFee      ?? 0,
          studentGroupFee: res.studentGroupFee ?? 0,
          totalFee:        res.totalFee        ?? 0,
          minStrength:     res.minStrength     ?? 0,
        };
        console.log('Fee response:', this.responseData);
      },
      error: (err: any) => console.error('calculateFee error', err)
    });
  }

  // ══════════════════════════════════════════════════════════════
  // BOOKING TYPES — from API: /api/booking-types
  // ══════════════════════════════════════════════════════════════
  bookingTypes: BookingTypeObj[] = [];
  selectedBookingTypeObj: BookingTypeObj | null = null;
  showBookingDropdown = false;

  /**
   * Convenience string getter — returns bookingKey of selected type.
   * Used in *ngIf comparisons in template.
   */
  get selectedBookingType(): string | null {
    return this.selectedBookingTypeObj?.bookingKey ?? null;
  }

  get isGeneralBooking():      boolean { return this.selectedBookingType === 'general'; }
  get isStudentGroupBooking(): boolean {
    return this.selectedBookingType === 'student_group' ||
           this.selectedBookingType === 'student_group100';
  }
  get isGeneralGroupBooking(): boolean { return this.selectedBookingType === 'general_group'; }
  get isGroupMode():           boolean { return this.isStudentGroupBooking || this.isGeneralGroupBooking; }
  get isNormalGroup():         boolean { return this.isStudentGroupBooking; }
  get isGeneralGroup():        boolean { return this.isGeneralGroupBooking; }

  /**
   * Load booking types from API — same endpoint as booking-dashboard.
   * API shape: { id, bookingKey, title, description, icon, priority, range, visitorRange }
   */
  loadBookingTypes(): void {
    this.bookingService.getBookingTypes().subscribe({
      next: (data: any[]) => {
        console.log('Booking Types API Response (full-booking):', data);
        // Sort by priority ascending so the list order matches the dashboard
        this.bookingTypes = data.sort((a: any, b: any) => (a.priority ?? 0) - (b.priority ?? 0));
        if (this.bookingTypes.length > 0) {
          this.selectedBookingTypeObj = this.bookingTypes[0];
          // Recalculate fee if a slot is already selected
          if (this.selectedSlot) this.calculateFee();
        }
      },
      error: (err: any) => console.error('loadBookingTypes error', err)
    });
  }

  /**
   * Select a booking type from the dropdown.
   * Accepts the full BookingTypeObj from the API (not a hard-coded string).
   * Resets visitor counts and contact/group forms — mirrors booking-dashboard selectBookingType().
   */
  selectBookingType(type: BookingTypeObj): void {
    this.selectedBookingTypeObj = type;
    this.showBookingDropdown    = false;

    const min = this.responseData?.minStrength ?? 0;

    // Apply minimum defaults based on booking key — mirrors dashboard clampAndSync()
    const studentDefault =
      (type.bookingKey === 'student_group' || type.bookingKey === 'student_group100')
        ? (min > 0 ? min : 25) : 0;
    const adultDefault =
      type.bookingKey === 'general_group'
        ? (min > 0 ? min : 100) : 0;

    this.counts = {
      childGeneral:   0,
      childDivyang:   0,
      studentGeneral: studentDefault,
      studentDivyang: 0,
      adultGeneral:   adultDefault,
      adultDivyang:   0,
    };

    // Reset detail rows
    this.childRows   = [];
    this.studentRows = [];
    this.adultRows   = [];
    this.divyangRows = [];

    // Reset contact / group forms
    this.groupInfo   = {
      fullName: '', schoolName: '', schoolAddress: '',
      leaderName: '', orgName: '', address: '',
      mobile: '', email: '', docType: ''
    };
    this.contactForm = {
      name: '', email: '', phone: '', idType: '',
      address: '', uploadDocType: '', qrImage: '', ticketNo: ''
    };

    // Recalculate fee with new booking type (same as dashboard selectBookingType)
    if (this.selectedSlot) this.calculateFee();
  }

  get groupTypeLabel(): string {
    if (this.isGeneralGroup) return 'General Group (100+)';
    if (this.isNormalGroup)  return 'Student Group (25–99)';
    return '';
  }

  // ══════════════════════════════════════════════════════════════
  // DYNAMIC ID TYPES — from API
  // ══════════════════════════════════════════════════════════════
  idTypesStudent: any[] = [];
  idTypesGeneral: any[] = [];

  loadIdTypesAdult(): void {
    this.bookingService.getIdTypes('General').subscribe({
      next:  (res: any[]) => { this.idTypesGeneral = res; },
      error: (err: any)   => console.error('loadIdTypesAdult error', err)
    });
  }

  loadIdTypesStudent(): void {
    this.bookingService.getIdTypes('Student').subscribe({
      next:  (res: any[]) => { this.idTypesStudent = res; },
      error: (err: any)   => console.error('loadIdTypesStudent error', err)
    });
  }

  // ══════════════════════════════════════════════════════════════
  // STEP 3 — VISITOR COUNTS & DETAIL ROWS
  // ══════════════════════════════════════════════════════════════
  counts: VisitorCounts = {
    childGeneral: 0, childDivyang: 0,
    studentGeneral: 0, studentDivyang: 0,
    adultGeneral: 0, adultDivyang: 0
  };

  get childTotal():   number { return this.counts.childGeneral; }
  get studentTotal(): number { return this.counts.studentGeneral; }
  get adultTotal():   number { return this.counts.adultGeneral; }
  get divyangTotal(): number { return this.counts.adultDivyang; }

  childRows:   ChildRow[]   = [];
  studentRows: StudentRow[] = [];
  adultRows:   AdultRow[]   = [];
  divyangRows: DivyangRow[] = [];

  getGrandTotal():   number { return this.childTotal + this.studentTotal + this.adultTotal + this.divyangTotal; }
  getNormalTotal():  number { return this.counts.childGeneral + this.counts.studentGeneral + this.counts.adultGeneral; }
  getTotalDivyang(): number { return this.counts.adultDivyang; }

  getDivyangBreakdownLabel(): string {
    const p: string[] = [];
    if (this.counts.childDivyang   > 0) p.push(`${this.counts.childDivyang} (Below 5 yrs)`);
    if (this.counts.studentDivyang > 0) p.push(`${this.counts.studentDivyang} (Below 18 yrs)`);
    if (this.counts.adultDivyang   > 0) p.push(`${this.counts.adultDivyang} (Above 18 yrs)`);
    return p.length ? p.join(', ') : '0';
  }

  get showStudentTable(): boolean { return this.studentRows.length > 0; }
  get showDivyangTable(): boolean { return this.divyangRows.length > 0; }

  inc(field: keyof VisitorCounts): void { this.counts[field]++; this.clampAndSync(); }
  dec(field: keyof VisitorCounts): void { if (this.counts[field] > 0) this.counts[field]--; this.clampAndSync(); }
  onCounts(): void { this.clampAndSync(); }

  private clampAndSync(): void {
    (Object.keys(this.counts) as (keyof VisitorCounts)[]).forEach(k => {
      const v = Number(this.counts[k]);
      this.counts[k] = isNaN(v) || v < 0 ? 0 : Math.floor(v);
    });

    const min        = this.responseData?.minStrength ?? 0;
    const bookingKey = this.selectedBookingTypeObj?.bookingKey;

    // Enforce minimums — mirrors dashboard clampAndSync()
    if ((bookingKey === 'student_group' || bookingKey === 'student_group100') &&
         this.counts.studentGeneral < (min > 0 ? min : 25)) {
      this.counts.studentGeneral = min > 0 ? min : 25;
    }
    if (bookingKey === 'general_group' && this.counts.adultGeneral < (min > 0 ? min : 100)) {
      this.counts.adultGeneral = min > 0 ? min : 100;
    }

    this.syncRows();
  }

  private syncRows(): void {
    const ct = this.childTotal;
    while (this.childRows.length < ct)
      this.childRows.push({ name: '', age: null, certNo: '', dob: '' });
    if (this.childRows.length > ct)
      this.childRows = this.childRows.slice(0, ct);

    const st = this.studentTotal;
    // Individual student rows only for General booking (not group)
    if (st > 0 && this.isGeneralBooking) {
      while (this.studentRows.length < st)
        this.studentRows.push({ name: '', age: null, idType: '', idNumber: '' });
      if (this.studentRows.length > st)
        this.studentRows = this.studentRows.slice(0, st);
    } else {
      this.studentRows = [];
    }

    this.adultRows = [];

    const nd: DivyangRow[] = [];
    for (let i = 0; i < this.counts.adultDivyang; i++)
      nd.push({ name: '', age: null, category: 'adult' });
    nd.forEach((row, idx) => { const ex = this.divyangRows[idx]; if (ex) nd[idx] = { ...ex }; });
    this.divyangRows = nd;
  }

  // ── Rates from API fee response ──────────────────────────────
  getStudentRate(): number { return this.responseData?.studentFee ?? 0; }
  getAdultRate():   number { return this.responseData?.generalFee ?? 0; }
  getDivyangRate(): number { return this.responseData?.divyangFee ?? 0; }
  getChildRate():   number { return this.responseData?.childFee   ?? 0; }

  /**
   * Subtotal calculation — mirrors dashboard getSubtotal() exactly.
   */
  getSubtotal(): number {
  if (this.isResumedBooking && this.resumeTotalAmount !== null) {
    return this.resumeTotalAmount;
  }

  const bookingKey = this.selectedBookingTypeObj?.bookingKey;
  switch (bookingKey) {
    case 'general':
      return (this.counts.studentGeneral * this.getStudentRate())
           + (this.counts.adultGeneral   * this.getAdultRate())
           + (this.counts.studentDivyang * this.getDivyangRate())
           + (this.counts.adultDivyang   * this.getDivyangRate());

    case 'general_group':
      return (this.counts.studentGeneral                              * this.getStudentRate())
           + ((this.counts.adultGeneral + this.counts.adultDivyang)   * this.getAdultRate())
           + (this.counts.studentDivyang                              * this.getDivyangRate());

    case 'student_group':
    case 'student_group100':
      return ((this.counts.studentGeneral + this.counts.studentDivyang) * this.getStudentRate())
           + (this.counts.adultGeneral                                  * this.getAdultRate())
           + (this.counts.adultDivyang                                  * this.getDivyangRate());

    default:
      return 0;
  }
}
  getStudentRateLabel(): string {
    const r = this.getStudentRate();
    if (this.isGeneralGroup) return `₹${r}/ticket (General Group)`;
    if (this.isNormalGroup)  return `₹${r}/ticket (Student Group)`;
    return `₹${r} per ticket`;
  }
  getAdultRateLabel(): string {
    const r = this.getAdultRate();
    if (this.isGeneralGroup) return `₹${r}/ticket (General Group)`;
    if (this.isNormalGroup)  return `₹${r}/ticket (Student Group)`;
    return `₹${r} per ticket`;
  }

  // ── Contact & Group forms ────────────────────────────────────
  contactForm: ContactForm = {
    name: '', email: '', phone: '', idType: '',
    address: '', uploadDocType: '', qrImage: '', ticketNo: ''
  };
  groupInfo: GroupInfo = {
    fullName: '', schoolName: '', schoolAddress: '',
    leaderName: '', orgName: '', address: '',
    mobile: '', email: '', docType: ''
  };

  // ── Validation — mirrors dashboard canProceed() ──────────────
  canProceed(): boolean {
    const bookingKey = this.selectedBookingTypeObj?.bookingKey;
    const min        = this.responseData?.minStrength ?? 0;

    if (!this.selectedBookingTypeObj || this.getGrandTotal() === 0) return false;

    if (this.isStudentGroupBooking && this.getNormalTotal() < (min > 0 ? min : 25)) return false;
    if (this.isGeneralGroupBooking && this.getNormalTotal() < (min > 0 ? min : 100)) return false;

    if (bookingKey !== 'general') {
      if (bookingKey === 'general_group') {
        if (!this.groupInfo.leaderName.trim()) return false;
        if ((this.groupInfo.mobile || '').replace(/\D/g, '').length !== 10) return false;
        if (!this.groupInfo.orgName.trim())    return false;
        if (!this.groupInfo.address.trim())    return false;
      } else {
        if (!this.groupInfo.fullName.trim())      return false;
        if ((this.groupInfo.mobile || '').replace(/\D/g, '').length !== 10) return false;
        if (!this.groupInfo.schoolName.trim())    return false;
        if (!this.groupInfo.schoolAddress.trim()) return false;
      }
      if (!this.groupInfo.certFile) return false;
    } else {
      if (!this.contactForm.name.trim()) return false;
      if ((this.contactForm.phone || '').replace(/\D/g, '').length !== 10) return false;
    }

    if (bookingKey === 'general_group' && this.adultTotal < (min > 0 ? min : 100)) return false;
    if ((bookingKey === 'student_group' || bookingKey === 'student_group100') &&
         this.studentTotal < (min > 0 ? min : 25)) return false;

    if (this.childTotal > 0 && !this.childRows.every(r => r.name.trim() && !!r.dob)) return false;
    if (this.showStudentTable) {
      if (this.isGroupMode && !this.studentRows.every(r => r.name.trim() && r.age != null && !!r.idType && r.idNumber.trim())) return false;
      if (!this.isGroupMode && !this.studentRows.every(r => r.name.trim() && r.age != null)) return false;
    }
    if (this.showDivyangTable && !this.divyangRows.every(r => r.name.trim())) return false;

    return true;
  }

  getProceedBlockReason(): string {
  const bookingKey = this.selectedBookingTypeObj?.bookingKey;
  const min        = this.responseData?.minStrength ?? 0;

  if (!this.selectedBookingTypeObj) return 'Please select a booking category';
  if (this.getGrandTotal() === 0)   return 'Please add at least one visitor';

  if (this.isStudentGroupBooking && this.getNormalTotal() < (min > 0 ? min : 25))
    return `⚠️ Student Group requires minimum ${min > 0 ? min : 25} visitors — currently ${this.getNormalTotal()} added`;
  if (this.isGeneralGroupBooking && this.getNormalTotal() < (min > 0 ? min : 100))
    return `⚠️ General Group requires minimum ${min > 0 ? min : 100} visitors — currently ${this.getNormalTotal()} added`;

  if (bookingKey !== 'general') {

    // ---- GROUP BOOKINGS ----
    if (bookingKey === 'general_group') {
      if (!this.groupInfo.leaderName?.trim()) return 'Enter full name (Group Details)';

      const digits = this.normalizeMobile(this.groupInfo.mobile);
      if (digits.length !== 10) return 'Enter valid 10-digit mobile number';

      const email = this.normalizeEmail(this.groupInfo.email);
      if (!email) return 'Enter email address';
      if (!this.isValidEmail(email)) return 'Enter valid email address';

      if (!this.groupInfo.orgName?.trim()) return 'Enter organisation name';
      if (!this.groupInfo.address?.trim()) return 'Enter organisation address';

    } else {
      if (!this.groupInfo.fullName?.trim()) return 'Enter full name';

      const digits = this.normalizeMobile(this.groupInfo.mobile);
      if (digits.length !== 10) return 'Enter valid 10-digit mobile number';

      const email = this.normalizeEmail(this.groupInfo.email);
      if (!email) return 'Enter email address';
      if (!this.isValidEmail(email)) return 'Enter valid email address';

      if (!this.groupInfo.schoolName?.trim())    return 'Enter school / college name';
      if (!this.groupInfo.schoolAddress?.trim()) return 'Enter school / college address';
    }

    if (!this.groupInfo.certFile) return 'Upload required group document';

  } else {

    // ---- GENERAL BOOKINGS ----
    if (!this.contactForm.name?.trim()) return 'Enter full name in Contact Information';

    const digits = this.normalizeMobile(this.contactForm.phone);
    if (digits.length !== 10) return 'Enter valid 10-digit phone number';

    const email = this.normalizeEmail(this.contactForm.email);
    if (!email) return 'Enter email address';
    if (!this.isValidEmail(email)) return 'Enter valid email address';
  }

  if (bookingKey === 'general_group' && this.adultTotal < (min > 0 ? min : 100))
    return 'Group Strength Is Not Qualified !!';
  if ((bookingKey === 'student_group' || bookingKey === 'student_group100') &&
       this.studentTotal < (min > 0 ? min : 25))
    return 'Student Group Strength Is Not Qualified !!';

  if (this.childTotal > 0 && !this.childRows.every(r => r.name.trim() && !!r.dob))
    return 'Fill in all children details (Name & DOB required)';

  if (this.showStudentTable) {
    if (this.isGroupMode && !this.studentRows.every(r => r.name.trim() && r.age != null && !!r.idType && r.idNumber.trim()))
      return 'Fill in all student details';
    if (!this.isGroupMode && !this.studentRows.every(r => r.name.trim() && r.age != null))
      return 'Fill in all student details (Name & Age required)';
  }

  if (this.showDivyangTable && !this.divyangRows.every(r => r.name.trim()))
    return 'Fill in names for all Divyang visitors';

  return '';
}

  // ══════════════════════════════════════════════════════════════
  // STEP 3 → STEP 4 — confirmBooking (calls API like dashboard)
  // ══════════════════════════════════════════════════════════════
  paymentMethod: PaymentMethod | null = null;
  bookingId    = '';
  seatNumbers: string[] = [];
  showConfirmation = false;
  message      = '';
  messageType: 'success' | 'error' = 'success';

confirmBooking(): void {
  // 1) Validate first
  if (!this.canProceed()) {
    const reason = this.getProceedBlockReason();
    alert(reason ? `Cannot proceed: ${reason}` : 'Please complete all required fields.');
    return;
  }

  // 2) Then confirm
  const confirmPay = confirm('Are you sure to proceed for payment?');
  if (!confirmPay) return;

  // 3) Save / proceed
  this.onSaveBookingData();
}

  /** Mirrors dashboard OnSaveBookingData() exactly */
onSaveBookingData(): void {
  console.log('onSaveBookingData() CALLED', {
    currentStep: this.currentStep,
    selectedDate: this.selectedDate,
    selectedTiming: this.selectedTiming,
    selectedSlot: this.selectedSlot,
    bookingKey: this.selectedBookingTypeObj?.bookingKey
  });

  // ✅ show loader immediately on button click
  this.saving = true;
  this.saveError = '';

  // --- validations (make sure to turn loader off before return) ---
  if (!this.selectedDate) {
    this.saving = false;
    this.message = 'Please select a date!';
    this.messageType = 'error';
    return;
  }

  const availableSeats = this.selectedSlot?.remainseat ?? 0;
  if (this.getGrandTotal() > availableSeats) {
    this.saving = false;
    alert(`Only ${availableSeats} seats available`);
    return;
  }

  const timeId = this.selectedTiming?.id;
  if (!timeId) {
    this.saving = false;
    this.message = 'Please select timing!';
    this.messageType = 'error';
    return;
  }

  // --- map fields based on booking type ---
  let name: any = '', phone: any = '', email: any = '',
    address: any = '', schoolName: any = '',
    idFile: any = null, idType: any = '';

  const bookingKey = this.selectedBookingTypeObj?.bookingKey;

  if (bookingKey === 'general') {
    name = this.contactForm.name;
    phone = this.contactForm.phone;
    email = this.contactForm.email;
    address = this.contactForm.address;
    idFile = this.contactForm.idFile;
    idType = this.contactForm.uploadDocType;
  } else if (bookingKey === 'general_group') {
    name = this.groupInfo.leaderName;
    phone = this.groupInfo.mobile;
    email = this.groupInfo.email;
    schoolName = this.groupInfo.orgName;
    address = this.groupInfo.address;
    idFile = this.groupInfo.certFile;
    idType = this.groupInfo.docType;
  } else if (bookingKey === 'student_group' || bookingKey === 'student_group100') {
    name = this.groupInfo.fullName;
    phone = this.groupInfo.mobile;
    email = this.groupInfo.email;
    schoolName = this.groupInfo.schoolName;
    address = this.groupInfo.schoolAddress;
    idFile = this.groupInfo.certFile;
    idType = this.groupInfo.docType;
  }

  // --- date formatting yyyy-MM-dd ---
  const year = this.selectedDate.getFullYear();
  const month = String(this.selectedDate.getMonth() + 1).padStart(2, '0');
  const day = String(this.selectedDate.getDate()).padStart(2, '0');
  const formattedDate = `${year}-${month}-${day}`;

  const showId = this.selectedSlot?.showTimeId; // (keeping your original variable as-is)

  // --- detail arrays ---
  const childBookingDetail = this.childRows.map(p => ({
    fullName: p.name,
    age: p.age,
    certificateNo: p.certNo,
    dob: p.dob,
    uploaddocument: p.file?.name
  }));

  const studentBookingDetail = this.studentRows.map(p => ({
    fullName: p.name,
    age: p.age,
    certificateNo: p.idNumber,
    idType: p.idType,
    uploaddocument: p.certFile?.name
  }));

  const divyangBookingDetail = this.divyangRows.map(p => ({
    fullName: p.name,
    age: p.age,
    uploaddocument: p.certFile?.name,
    category: p.category
  }));

  // --- payload (same as your original) ---
  const payload = {
    showDate: formattedDate,
    showTimeId: timeId,
    showId: showId,
    bookingType: this.selectedBookingTypeObj?.title,
    totalTickets: this.getGrandTotal(),
    bookingStatus: 'PENDING',
    totalAmount: this.getSubtotal(),
    fullName: name,
    mobile: phone,
    email: email,
    address: address,
    idProofDocument: idFile?.name,
    idProofType: idType,
    schoolOrOrganizationName: schoolName,
    childTicket: this.childTotal,
    studentTicket: this.studentTotal,
    adultTicket: this.adultTotal,
    divyangTicket: this.divyangTotal,
    childrenDetails: childBookingDetail,
    studentDetails: studentBookingDetail,
    divyangDetails: divyangBookingDetail
  };

  const formData = new FormData();
  formData.append(
    'ticketBookingMaster',
    new Blob([JSON.stringify(payload)], { type: 'application/json' })
  );
  if (idFile) formData.append('idProofdocument', idFile);
  this.childRows.forEach(p => p.file && formData.append('childrenDocs', p.file));
  this.studentRows.forEach(p => p.certFile && formData.append('studentDocs', p.certFile));
  this.divyangRows.forEach(p => p.certFile && formData.append('divyangDocs', p.certFile));

  // ✅ (optional but recommended) allow loader to paint before HTTP starts
  // If you don't need this, you can remove setTimeout and call API directly.
  setTimeout(() => {
    this.bookingService.saveBookingReferenceDetail(formData).subscribe({
      next: (res: any) => {
        console.log('SAVE SUCCESS HANDLER HIT', res);

        if (res?.status === 'success') {
          // keep loader visible for a short time (optional)
          setTimeout(() => {
            const ref = String(res.ticketNo || res.bookingReference || '').trim();

            this.bookingReference = ref || null;
            this.bookingId = ref;

            // move forward
            this.currentStep = 4;

            this.saving = false;
            // If step navigation destroys this component, loader will disappear anyway.
            // If you want to stop it explicitly:
            // this.saving = false;
          }, 800);
        } else {
          this.saving = false;
          this.saveError =
            res?.message || ('Unexpected status: ' + (res?.status ?? 'UNKNOWN'));
          console.warn('Unexpected status:', res?.status);
        }
      },
      error: (err: any) => {
        console.error('saveBookingDetailnew error', err);
        this.saving = false;
        this.saveError = 'Booking failed!';
        this.message = 'Booking failed!';
        this.messageType = 'error';
      }
    });
  }, 0);
}

  openRazorpay(response: any): void {
    const options: any = {
      key:         'rzp_test_SJTSnAhAFUNE01',
      amount:      response.amount * 100,
      currency:    'INR',
      name:        'Planetarium Booking',
      description: 'Ticket Payment',
      order_id:    response.orderId,
      handler:     (paymentResponse: any) => {
        this.ngZone.run(() => {
          const verifyPayload = {
            razorpay_payment_id: paymentResponse.razorpay_payment_id,
            razorpay_order_id:   paymentResponse.razorpay_order_id,
            razorpay_signature:  paymentResponse.razorpay_signature,
            bookingId:           response.bookingId,
            seaseatsAllocated:   response.seaseatsAllocated
          };
          this.bookingService.verifyPaymentStaffbooking(verifyPayload).subscribe({
            next: () => {
              this.showConfirmation = true;
              this.currentStep      = 5;
              this.message          = 'Payment Successful!';
              this.messageType      = 'success';
            },
            error: () => { this.message = 'Payment Verification Failed!'; this.messageType = 'error'; }
          });
        });
      },
      prefill: { name: this.contactForm.name, email: this.contactForm.email, contact: this.contactForm.phone },
      theme:   { color: '#0d6efd' },
      modal:   { ondismiss: () => this.ngZone.run(() => { this.message = 'Payment Cancelled!'; this.messageType = 'error'; }) }
    };
    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  }

  bookingReference: string | null = null;

  // ══════════════════════════════════════════════════════════════
  // STEP 4 — PAYMENT CHOICE
  // ══════════════════════════════════════════════════════════════

selectPayment(method: PaymentMethod): void {

  console.log('selectPayment() called', {
    method,
    bookingId: this.bookingId,
    resumeRefId: this.resumeRefId,
    isResumedBooking: this.isResumedBooking,
    bookingReference: (this as any).bookingReference,
    refFromGetter: this._getBookingReferenceForPayment()
  });

  // 🔥 START LOADER
  this.saving = true;

  this.paymentMethod = method;
  this.resumeError = '';
  (this as any).paymentInitError = '';
  (this as any).paymentInitLoading = true;

  const bookingReference = this._getBookingReferenceForPayment();

  if (!bookingReference) {
    this.saving = false; // ❌ stop loader
    (this as any).paymentInitLoading = false;
    (this as any).paymentInitError = 'Booking reference not found. Please resume again.';
    return;
  }

  const paymentType = method === 'counter' ? 'CASH' : 'ONLINE';

  const ticketBookingMasterPayload: any = {
    bookingReference,
    showDate: this._toLocalDateString(this.selectedDate),
    bookingType: this.selectedBookingTypeObj?.title ?? null,
    bookingStatus: 'PENDING',
    totalAmount: this.getSubtotal(),
    fullName: this.contactForm?.name ?? null,
    mobile: this.contactForm?.phone ?? null,
    email: this.contactForm?.email ?? null,
    address: this.contactForm?.address ?? null,
    schoolOrOrganizationName:
      this.groupInfo?.schoolName || this.groupInfo?.orgName || null,
    paymentType
  };

  const fd = new FormData();
  fd.append(
    'ticketBookingMaster',
    new Blob([JSON.stringify(ticketBookingMasterPayload)], { type: 'application/json' })
  );

  this.http.post<any>(
    `${environment.apiBaseUrl}/api/full-bookings/mark-ticket-and-online-collection`,
    fd
  ).pipe(
    finalize(() => {
      // 🔥 STOP LOADER ALWAYS
      this.saving = false;
      (this as any).paymentInitLoading = false;
    }),
    catchError(err => {
      (this as any).paymentInitError =
        err?.error?.message || 'Unable to initiate payment.';
      return of(null);
    })
  ).subscribe(res => {
    if (!res) return;

    // 🔥 ONLINE -> redirect
    if (res.status === 'ONLINE' && res.redirectUrl) {
      window.location.href = res.redirectUrl;
      return;
    }

    // 🔥 CASH FLOW
    if (res.status === 'CASH') {
      this.currentStep = 5;

      this.http.get<any>(
        `${environment.apiBaseUrl}/api/payat-counter-bookings/show-counter-details/${encodeURIComponent(bookingReference)}`
      ).pipe(
        catchError(() => of(null))
      ).subscribe(d => {
        if (!d) return;

        this.bookingId = d.ticketId || this.bookingId || bookingReference;

        (this.contactForm as any) = this.contactForm ?? {};
        (this.contactForm as any).ticketNo = d.ticketId || this.bookingId;

        if (d.qrCode) {
          (this.contactForm as any).qrImage = d.qrCode;
        }
      });

      return;
    }

    // 🔥 fallback
    this.currentStep = 5;
  });
}
  goBackToPaymentChoice(): void { this.paymentMethod = null; this.currentStep = 4; }
  goToStep(step: number): void  { if (step <= 3) this.paymentMethod = null; this.currentStep = step; }

  // ══════════════════════════════════════════════════════════════
  // RESUME BOOKING MODAL
  // ══════════════════════════════════════════════════════════════
  showResumeModal  = false;
  resumeStep       = 1;
  resumeInput      = '';
  resumeError      = '';
  otpInput         = '';
  otpResendTimer   = 0;
  private _otpInterval: any  = null;
  private _pendingState: any = null;

  private saveBookingState(): void {
    const state = {
      bookingId: this.bookingId, seatNumbers: this.seatNumbers,
      selectedBookingTypeObj: this.selectedBookingTypeObj,
      planetariumId:          this.selectedPlanetarium.planetariumId,
      selectedSlot:           this.selectedSlot,
      selectedTimingId:       this.selectedTiming?.id,
      selectedDate:           this.selectedDate.toISOString(),
      counts:                 { ...this.counts },
      contactForm:            { ...this.contactForm, idFile: undefined },
      groupInfo:              { ...this.groupInfo,   certFile: undefined },
      childRows:              this.childRows.map(r  => ({ ...r, file:     undefined })),
      studentRows:            this.studentRows.map(r => ({ ...r, certFile: undefined })),
      divyangRows:            this.divyangRows.map(r => ({ ...r, certFile: undefined })),
    };
    try { localStorage.setItem(`fbk_${this.bookingId}`, JSON.stringify(state)); } catch {}
  }

  openResumeModal(): void {
    this.showResumeModal = true; this.resumeStep = 1;
    this.resumeInput = ''; this.resumeError = '';
    this.otpInput = ''; this._pendingState = null;
    clearInterval(this._otpInterval); this.otpResendTimer = 0;
  }
  closeResumeModal(): void { this.showResumeModal = false; clearInterval(this._otpInterval); }


  resumeLoading = false;
resumeRefId = '';     // normalized reference id that passed validation
maskedMobile = ''; 

  private _maskIndianMobile(phone: string): string {
    if (!phone || phone.length < 4) return 'your registered number';
    const last4 = phone.slice(-4);
    const masked = phone.slice(0, phone.length - 4).replace(/\d/g, '•');
    return `+91 ${masked}${last4}`;
  }

sendResumeOtp(): void {
  const inputId = this.resumeInput.trim().toUpperCase();
  if (!inputId) { this.resumeError = 'Please enter a Reference ID.'; return; }

  this.resumeError = '';
  this.resumeLoading = true;

  // clear previous OTP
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
  }>(`${environment.apiBaseUrl}/api/full-bookings/check`, payload)
  .pipe(
    finalize(() => this.resumeLoading = false),
    catchError(() => {
      this.resumeError = 'Unable to validate Reference ID right now.';
      return of(null);
    })
  )
  .subscribe(res => {
    if (!res) return;

    if (!res.exists) {
      this.resumeError = res.message || 'No pending booking found for this ID.';
      return;
    }

    // Prefer REF from API (important because step-4 API needs REF...)
    const ref = String(res.bookingReference || inputId).trim().toUpperCase();
    this.resumeRefId = ref;
    this.bookingReference = ref;

    this.maskedMobile = res.mobile ? this._maskIndianMobile(res.mobile) : '';

    // Store OTP from API response (for frontend-only verification as you requested)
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

  getMaskedMobile(): string {
    return this.maskedMobile || 'your registered number';
  }

  resendOtp(): void {
  if (this.otpResendTimer > 0) return;
  this.otpInput = '';
  this.resumeError = '';
  this._startOtpTimer();
}

private _startOtpTimer(): void {
  clearInterval(this._otpInterval);
  this.otpResendTimer = 30;

  this._otpInterval = setInterval(() => {
    this.otpResendTimer--;
    if (this.otpResendTimer <= 0) clearInterval(this._otpInterval);
  }, 1000);
}

private _resumeServerOtp: string | null = null; //new variable to store otp
verifyResumeOtp(): void {
   const otp = this.otpInput.trim();

  if (!otp) { this.resumeError = 'Please enter the OTP.'; return; }

  // NEW: verify against OTP received in sendResumeOtp() response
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

  // ✅ Preselect/highlight based on server paymentType (CASH/ONLINE)
 // ✅ Resume default highlight: Counter (Cash)
// Many responses have paymentType = null, so don't set null.
const payType = String(d.paymentType ?? '').trim().toUpperCase();
const bookingStatus = String(d.bookingStatus ?? '').trim().toUpperCase();

if (payType === 'ONLINE') {
  this.paymentMethod = 'online';
} else if (payType === 'CASH' || payType === 'COUNTER' || payType === 'PAYATCOUNTER') {
  this.paymentMethod = 'counter';
} else {
  // If backend didn't send paymentType yet, we still want Cash highlighted on resume
  this.paymentMethod = 'online';
}

  this.isResumedBooking = true;

  this.resumeTotalAmount =
    (d.totalAmount !== null && d.totalAmount !== undefined) ? Number(d.totalAmount) : null;

  const refFromApi = String(d.bookingIdRef ?? d.bookingReference ?? resumeRef).trim();
  this.bookingReference = refFromApi || resumeRef;

  const bookingKey = this._bookingKeyFromApiType(d.bookingType);
  this.selectedBookingTypeObj = ({
    title: d.bookingType,
    bookingKey
  } as unknown) as BookingTypeObj;

  try {
    const ticketId = (d.ticketId && String(d.ticketId).trim()) ? String(d.ticketId).trim() : '';
    this.bookingId = ticketId || this.bookingReference || resumeRef;

    this.selectedSlot = ({
      showName: d.showName,
      time: d.startTime,
      type: d.showType,
      language: d.showLanguage,
      showType: d.showType,
      showLanguage: d.showLanguage
    } as unknown) as ShowSlot;

    const parsedDate = new Date(d.showDate);
    if (isNaN(parsedDate.getTime())) {
      this.resumeError = 'Invalid show date returned from server.';
      return;
    }
    this.selectedDate = parsedDate;

    const matchedPl =
      this.planetariums?.find((p: Planetarium) =>
        (p.name || '').toLowerCase() === (String(d.planetarium || '')).toLowerCase()
      ) ?? null;

    this.selectedPlanetariumObj =
      matchedPl ?? (({ name: d.planetarium } as unknown) as Planetarium);

    const baseCounts: any = this.counts ?? {};
    this.counts = {
      ...baseCounts,
      childGeneral:   Number(d.childTicket ?? 0) || 0,
      studentGeneral: Number(d.studentTicket ?? 0) || 0,
      adultGeneral:   Number(d.adultTicket ?? 0) || 0,
      adultDivyang:   Number(d.divyangTicket ?? 0) || 0,
    };

    const baseContact: any = this.contactForm ?? {};
this.contactForm = {
  ...baseContact,
  name: d.fullName ?? '',
  phone: d.mobile ?? '',
  email: d.email ?? '',
  address: d.address ?? '',

  // ✅ map QR
  qrImage: (d.qrCode ?? baseContact.qrImage ?? '').toString().replace(/\s/g, '').trim(),

  // ✅ map ticket no if available
  ticketNo: (d.ticketId ?? baseContact.ticketNo ?? '').toString().trim()
};

    const baseGroup: any = this.groupInfo ?? {};
    this.groupInfo = {
      ...baseGroup,
      schoolName: d.schoolOrOrganizationName ?? '',
      orgName: d.schoolOrOrganizationName ?? ''
    };

    // ❌ REMOVE THIS LINE (it was killing the highlight)
    // this.paymentMethod = null;

    this.showResumeModal = false;
    clearInterval(this._otpInterval);

    this.currentStep = (d.bookingStatus === 'CONFIRMED') ? 5 : 4;
  } catch (e) {
    console.error('Resume restore failed:', e, d);
    this.resumeError = 'Unable to restore booking.';
  }
});
}

  // ══════════════════════════════════════════════════════════════
  // STEP 5 — TICKET & DOWNLOAD
  // ══════════════════════════════════════════════════════════════
  private generateSeatNumbers(): string[] {
    return Array.from({ length: this.getGrandTotal() }, (_, i) => `S${i + 1}`);
  }
  getSeatLabel(): string {
    if (!this.seatNumbers.length) return '—';
    if (this.seatNumbers.length <= 6) return this.seatNumbers.join(', ');
    return `${this.seatNumbers.slice(0, 6).join(', ')} ... (${this.seatNumbers.length} seats)`;
  }

  downloadTicket(): void {
    const contactName = this.isGroupMode
      ? (this.isGeneralGroup ? this.groupInfo.leaderName : this.groupInfo.fullName)
      : this.contactForm.name;

    const qrHtml = this.contactForm.qrImage
      ? `<img src="data:image/png;base64,${this.contactForm.qrImage}" style="width:120px;height:120px" alt="QR Code"/>`
      : `<div style="width:120px;height:120px;background:#f1f5f9;display:flex;align-items:center;justify-content:center;font-size:.7rem;color:#94a3b8">QR Code</div>`;

    const html = `<html><head><meta charset="UTF-8"><title>Ticket ${this.bookingId}</title>
<style>body{font-family:Arial,sans-serif;max-width:600px;margin:2rem auto;padding:1rem}
table{width:100%;border-collapse:collapse}td{padding:.5rem .75rem;border-bottom:1px solid #e2e8f0}
td:first-child{color:#64748b;width:40%}.hd{background:#0f172a;color:#fff;padding:1rem;border-radius:8px 8px 0 0;display:flex;justify-content:space-between}
.ticket{border:1px solid #e2e8f0;border-radius:8px;overflow:hidden}.strip{background:${this.paymentMethod === 'online' ? '#16a34a' : '#d97706'};color:#fff;padding:.4rem 1rem;font-weight:700;font-size:.85rem}
.ft{background:#fef9c3;padding:.5rem 1rem;font-size:.8rem;color:#92400e}.bid{font-family:monospace;font-size:1.2rem;letter-spacing:2px}</style></head><body>
<div class="ticket">
<div class="hd"><div><div style="font-size:.7rem;opacity:.7">🎟️ E-Ticket</div><div style="font-weight:700">${this.selectedPlanetarium.name}</div></div>
<div style="text-align:right"><div style="font-size:.7rem;opacity:.7">Ticket No.</div><div class="bid">${this.contactForm.ticketNo || this.bookingId}</div></div></div>
<div class="strip">${this.paymentMethod === 'online' ? '✅ PAID' : '⏳ PENDING — Pay ₹' + this.getSubtotal() + ' at Counter'}</div>
<table>
<tr><td>Name</td><td>${contactName}</td></tr>
<tr><td>Show</td><td>${this.selectedSlot?.showName}</td></tr>
<tr><td>Type</td><td>${this.selectedSlot?.showType} · ${this.selectedSlot?.showLanguage}</td></tr>
<tr><td>Duration</td><td>${this.selectedSlot?.durationMinutes} mins</td></tr>
<tr><td>Date & Time</td><td>${this.selectedDateLabel} at ${this.selectedSlot?.time}</td></tr>
<tr><td>Venue</td><td>${this.selectedPlanetarium.name}</td></tr>
<tr><td>Total Visitors</td><td>${this.getGrandTotal()}</td></tr>
${this.seatNumbers.length > 0 ? `<tr><td>Seat Numbers</td><td>${this.getSeatLabel()}</td></tr>` : ''}
<tr><td>Booking Type</td><td>${this.selectedBookingTypeObj?.title ?? ''}</td></tr>
<tr><td>Payment Mode</td><td>${this.paymentMethod === 'online' ? '💳 Online (Paid)' : '🏛️ Counter Payment'}</td></tr>
<tr><td><strong>Amount</strong></td><td><strong>₹${this.getSubtotal()}</strong></td></tr>
</table>
<div style="text-align:center;padding:1rem">${qrHtml}<p style="font-size:.7rem;color:#64748b">Scan at Entry</p></div>
<div class="ft">⚠ Arrive 15 minutes early. Carry a valid ID proof.${this.paymentMethod === 'counter' ? ' Complete payment at counter before show time.' : ''}</div>
</div></body></html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `Ticket_${this.contactForm.ticketNo || this.bookingId}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }

  resendEmail(): void {
    const email = this.isGroupMode ? this.groupInfo.email : this.contactForm.email;
    alert('E-ticket resent to ' + email);
  }

  // ══════════════════════════════════════════════════════════════
  // RESET
  // ══════════════════════════════════════════════════════════════
  resetBooking(): void {
    this.currentStep            = 1;
    this.selectedPlanetariumObj = null;
    this.selectedSlot           = null;
    this.selectedTiming         = null;
    this.daySchedule            = [];
    // Reset to first booking type from API list (not hard-coded string)
    this.selectedBookingTypeObj = this.bookingTypes[0] ?? null;
    this.showBookingDropdown    = false;
    this.counts = { childGeneral: 0, childDivyang: 0, studentGeneral: 0, studentDivyang: 0, adultGeneral: 0, adultDivyang: 0 };
    this.childRows = []; this.studentRows = []; this.adultRows = []; this.divyangRows = [];
    this.contactForm = { name: '', email: '', phone: '', idType: '', address: '', uploadDocType: '', qrImage: '', ticketNo: '' };
    this.groupInfo   = { fullName: '', schoolName: '', schoolAddress: '', leaderName: '', orgName: '', address: '', mobile: '', email: '', docType: '' };
    this.paymentMethod    = null;
    this.bookingId        = '';
    this.seatNumbers      = [];
    this.showConfirmation = false;
    this.selectedDate     = new Date();
    this.currentMonth     = new Date();
    this.buildCalendar();
  }

  // ══════════════════════════════════════════════════════════════
  // FILE HANDLING
  // ══════════════════════════════════════════════════════════════
  triggerFile(id: string): void {
    const el = document.getElementById(id) as HTMLInputElement | null;
    if (el) el.click();
  }
  private checkFile(f: File, ev: any): boolean {
    if (f.size > 5 * 1024 * 1024) { alert('Max 5 MB'); ev.target.value = ''; return false; }
    if (!['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'].includes(f.type)) {
      alert('PDF / JPG / PNG only'); ev.target.value = ''; return false;
    }
    return true;
  }
  onChildFile(ev: any,   r: ChildRow):   void { const f = ev.target.files?.[0]; if (f && this.checkFile(f, ev)) r.file         = f; ev.target.value = ''; }
  onStudentFile(ev: any, r: StudentRow): void { const f = ev.target.files?.[0]; if (f && this.checkFile(f, ev)) r.certFile     = f; ev.target.value = ''; }
  onAdultFile(ev: any,   r: AdultRow):   void { const f = ev.target.files?.[0]; if (f && this.checkFile(f, ev)) r.aadharFile   = f; ev.target.value = ''; }
  onDivyangFile(ev: any, r: DivyangRow): void { const f = ev.target.files?.[0]; if (f && this.checkFile(f, ev)) r.certFile     = f; ev.target.value = ''; }
  onGrpCert(ev: any):                    void { const f = ev.target.files?.[0]; if (f && this.checkFile(f, ev)) this.groupInfo.certFile  = f; ev.target.value = ''; }
  onContactFile(ev: any):                void { const f = ev.target.files?.[0]; if (f && this.checkFile(f, ev)) this.contactForm.idFile  = f; ev.target.value = ''; }
  rmFile(row: any, key: string, e: Event): void { e.stopPropagation(); e.preventDefault(); row[key] = undefined; }
  rmGrpCert(e: Event):     void { e.stopPropagation(); e.preventDefault(); this.groupInfo.certFile  = undefined; }
  rmContactFile(e: Event): void { e.stopPropagation(); e.preventDefault(); this.contactForm.idFile = undefined; }

  // ══════════════════════════════════════════════════════════════
  // CONSTRUCTOR + ngOnInit
  // ══════════════════════════════════════════════════════════════
  constructor(
    private planetoriumService: PlanetoriumService,
    private bookingService:     BookingTicketServiceService,
    private auditoriumService:  AuditoriumService,
    private ngZone:             NgZone,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.buildCalendar();
    this.loadPlanetariums();    // Step 1
    this.loadBookingTypes();    // Step 3 — from /api/booking-types
    this.loadIdTypesAdult();    // Step 3
    this.loadIdTypesStudent();  // Step 3
  }

  resumeTotalAmount: number | null = null;
isResumedBooking = false;

private _bookingKeyFromApiType(apiBookingType: string): string {
  const t = (apiBookingType || '').trim().toLowerCase();

  // adjust strings to exactly match your backend values
  if (t === 'general') return 'general';
  if (t === 'general group') return 'general_group';
  if (t === 'student group') return 'student_group';
  if (t === 'student group 100') return 'student_group100';

  // fallback (so subtotal doesn't become 0 silently)
  return 'general';
}

  paymentInitLoading = false;
paymentInitError = '';
paymentInitResponse: any = null;

// If you already have bookingReference stored elsewhere, use that.
// For resume flow, we are using resumeRefId as REF...
private _getBookingReferenceForPayment(): string | null {
  const ref =
    this.bookingReference ||
    (this.bookingId?.startsWith('REF') ? this.bookingId : null) ||
    (this.resumeRefId?.startsWith('REF') ? this.resumeRefId : null);

  return ref?.trim() ? ref.trim() : null;
}

private _toLocalDateString(d: Date | null | undefined): string | null {
  if (!d || !(d instanceof Date) || isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10); // yyyy-mm-dd
}

get qrImageSrc(): string {
  const qr = (this.contactForm as any)?.qrImage;
  if (!qr) return '';

  const cleaned = String(qr).replace(/\s/g, '').trim(); // removes newlines/spaces
  if (!cleaned) return '';

  return cleaned.startsWith('data:image')
    ? cleaned
    : `data:image/png;base64,${cleaned}`;
}

setAgeFromDob(dobStr: string, c: any) {
  if (!dobStr) { c.age = null; return; }

  const [y, m, d] = dobStr.split('-').map(Number);
  const dob = new Date(y, m - 1, d);
  const today = new Date();

  if (dob > today) { c.age = null; return; }

  let age = today.getFullYear() - dob.getFullYear();
  const birthdayDone =
    today.getMonth() > dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() >= dob.getDate());
  if (!birthdayDone) age--;

  c.age = age;

  if (age > 5) {
    alert('Child age is bigger than 5. It must be less than or equal to 5.');
    c.age = null;   // or set to 5 if you prefer: c.age = 5;
    c.dob = null;   // optional: clear DOB too
  }
}

validateChildAge(c: any) {
  const age = Number(c.age);
  if (!Number.isFinite(age)) return;

  if (age > 5) {
    alert('Child age is bigger than 5. It must be less than or equal to 5.');
    c.age = 5; // or null
  }
  if (age < 0) c.age = 0;
}

onMobileInput(e: Event) {
  const input = e.target as HTMLInputElement;

  // keep only digits and limit to 10
  const digits = input.value.replace(/\D/g, '').slice(0, 10);

  input.value = digits;           // update what user sees
  this.groupInfo.mobile = digits; // update model
}

statusLoading = false;
statusError = '';
statusDetails: any = null;
statusRows: Array<{ key: string; value: any }> = [];

checkStatusDetails(): void {
  this.statusError = '';
  this.statusRows = [];
  this.statusDetails = null;

  // Must be REF... (bookingReference)
  const ref = (this.bookingReference || this.resumeRefId || '').trim().toUpperCase();
  if (!ref) {
    this.statusError = 'Reference number not found.';
    return;
  }

  this.statusLoading = true;

  this.http.get<any>(
    `${environment.apiBaseUrl}/api/full-bookings/get-status-details/${encodeURIComponent(ref)}`
  ).pipe(
    finalize(() => (this.statusLoading = false)),
    catchError(err => {
      this.statusError = err?.error?.message || 'Unable to fetch status details.';
      return of(null);
    })
  ).subscribe(res => {
    if (!res) return;

    this.statusDetails = res;

    // Render as key/value rows with friendly labels + formatting
    const labelMap: Record<string, string> = {
      id: 'ID',
      fullName: 'Name',
      merchantTxnNo: 'Merchant Txn No',
      totalAmount: 'Total Amount',
      bookingStatus: 'Booking Status',
      paymentStatus: 'Payment Status',
      cratedDt: 'Created Date'
    };

    const formatValue = (k: string, v: any) => {
      if (v === null || v === undefined || v === '') return '-';
      if (k === 'totalAmount') return `₹${Number(v)}`;
      return v;
    };

    if (Array.isArray(res)) {
      this.statusRows = res.map((v, i) => ({
        key: String(i),
        value: typeof v === 'object' ? JSON.stringify(v) : v
      }));
      return;
    }

    if (typeof res === 'object') {
      const preferredOrder = ['id', 'fullName', 'merchantTxnNo', 'totalAmount', 'bookingStatus', 'paymentStatus', 'cratedDt'];

      const keys = [
        ...preferredOrder.filter(k => k in res),
        ...Object.keys(res).filter(k => !preferredOrder.includes(k))
      ];

      this.statusRows = keys.map(k => ({
        key: labelMap[k] || k,
        value: formatValue(k, res[k])
      }));
      return;
    }

    this.statusRows = [{ key: 'Value', value: res }];
  });
}

// (optional but recommended) add these fields in your component
txnStatusLoading = false;
txnStatusError = '';
txnStatusResponse: any = null;

checkStatusCheck(merchantTxnNo: any): void {
  const txn = String(merchantTxnNo ?? '').trim();
  if (!txn) {
    this.txnStatusError = 'Merchant Txn No not available.';
    return;
  }

  this.txnStatusError = '';
  this.txnStatusResponse = null;
  this.txnStatusLoading = true;

  this.http.post<any>(
    `${environment.apiBaseUrl}/api/staff-bookings/status`,
    null,
    { params: { merchantTxn: txn } }
  ).pipe(
    finalize(() => (this.txnStatusLoading = false)),
    catchError(err => {
      this.txnStatusError = err?.error?.message || 'Unable to fetch transaction status.';
      return of(null);
    })
  ).subscribe(res => {
    if (!res) return;

    this.txnStatusResponse = res;

    // Expected: { redirectUrl: "...", status: "0000" }
    const status = String(res.status ?? '').trim();
    const redirectUrl = String(res.redirectUrl ?? '').trim();

    if (status === '0000' && redirectUrl) {
      window.location.href = redirectUrl; // redirect
      return;
    }

    // if not success, show error
    this.txnStatusError = res.message || `Transaction status: ${status || 'UNKNOWN'}`;
  });
}

saving = false;
  saveError = '';

  normalizeMobile(val: any): string {
  return String(val ?? '').replace(/\D/g, '').slice(0, 10);
}

isValidEmail(email: string): boolean {
  // simple, practical email check
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email);
}

normalizeEmail(val: any): string {
  return String(val ?? '').trim();
}

todayIso = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"

clampAge(v: any): number | null {
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  return Math.min(18, Math.max(1, Math.trunc(n)));
}

}