import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../../environments/environment';

interface ShowBookingDetails {
  showId: number;
  showName: string;
  description: string;
  durationMinutes: number;
  showType: '2D' | '3D';
  showLanguage: string;
  showImagePath: string | null;
  showStatus: string;
  auditoriumId: number;

  planetariumId: number;
  planetariumName: string;
  planetariumCity: string;
  planetariumDescription: string | null;
  planetariumImagePath: string | null;
  planetariumEstablished: string | null;
  planetariumStatus: string;
}

interface ShowTimingApi {
  id: number;
  startTime: string;
  endTime: string;
  totalSeats: number; // ✅ NEW
  maxSeats: number;   // ✅ available seats
}

interface ShowTimingUI {
  id: number;
  time: string;
  startTime: string;
  endTime: string;
  seatsLeft: number;
  totalSeats: number;
  status: 'high' | 'mid' | 'low';
}

interface CalendarDay {
  date: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  isPast: boolean;
  fullDate?: Date;
}

@Component({
  selector: 'app-booking-step1',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './booking-step1.component.html',
  styleUrl: './booking-step1.component.css'
})
export class BookingStep1Component implements OnInit {
  @Output() completed = new EventEmitter<{
  selectedDate: Date;
  selectedTiming: any;
  selectedPlanetarium: any;
  selectedTheme: any; // keep this as show details/showId if you use it elsewhere
}>();

  // ── Data for info card (loaded from API) ──────────────────────────────────
  bookingDetails: ShowBookingDetails | null = null;

  selectedShowTheme = { name: '', description: '', duration: 0 };
  showType: '2D' | '3D' = '2D';
  showLanguage: 'hindi' | 'english' = 'english';

  selectedPlanetarium = {
    id: 0,
    name: '',
    city: '',
    description: '',
    image: '',
    established: '',
    status: 'A',
    location: '',
    timing: ''
  };

  // ── Calendar ──────────────────────────────────────────────────────────────
  selectedMonth: number = new Date().getMonth();
  selectedYear: number = new Date().getFullYear();
  calendarDays: CalendarDay[] = [];
  monthNames = [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December'
  ];

  feeShowTimingId: number | null = null;

  selectedDate: Date = new Date();

  // ── Timings ───────────────────────────────────────────────────────────────
  currentShowId: number | null = null;
  timingsLoading = false;
  showTimings: ShowTimingUI[] = [];
  selectedTiming: ShowTimingUI | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.generateCalendar();

    this.route.queryParamMap.subscribe(params => {
      const showIdStr = params.get('showId');
      const showId = showIdStr ? Number(showIdStr) : null;

      if (!showId) {
        this.router.navigate(['/']);
        return;
      }

      this.currentShowId = showId;
      this.loadBookingDetails(showId);
      this.loadShowTimings(showId, this.selectedDate);
    });
  }

  // ── Step continue ─────────────────────────────────────────────────────────
 onContinue(): void {
  if (!this.selectedTiming) return;

  this.completed.emit({
    selectedDate: this.selectedDate,
    selectedTiming: this.selectedTiming,      // ✅ contains id=287/285
    selectedPlanetarium: this.selectedPlanetarium,
    selectedTheme: {
      id: this.currentShowId,                 // ✅ keep showId here (NOT showTimeId)
      name: this.selectedShowTheme?.name,
      showType: this.showType,
      showLanguage: this.showLanguage,                 // ✅ add
      durationMinutes: this.selectedShowTheme?.duration // ✅ add (or from bookingDetails)
    }
  });
}

  // ── Booking details API ───────────────────────────────────────────────────
  private loadBookingDetails(showId: number): void {
    const url = `${environment.apiBaseUrl}/api/shows/${showId}/booking-details`;

    this.http.get<ShowBookingDetails>(url).subscribe({
      next: (res) => {
        this.bookingDetails = res;

        this.selectedPlanetarium = {
          id: res.planetariumId,
          name: res.planetariumName,
          city: res.planetariumCity,
          location: res.planetariumCity,
          timing: '10:00 AM - 05:00 PM',
          description: res.planetariumDescription ?? '',
          established: res.planetariumEstablished ?? '',
          status: res.planetariumStatus,
          image: res.planetariumImagePath
            ? `${environment.apiBaseUrl}/${res.planetariumImagePath.replace(/^\/+/, '')}`
            : 'assets/img1.jpg'
        };

        this.selectedShowTheme = {
          name: res.showName,
          description: res.description ?? '',
          duration: res.durationMinutes ?? 0
        };

        this.showType = res.showType;

        const lang = (res.showLanguage ?? '').toLowerCase();
        this.showLanguage = (lang.includes('hindi') || lang.includes('हिं')) ? 'hindi' : 'english';
      },
      error: (err) => {
        console.error('Failed to load booking details:', err);
        this.router.navigate(['/']);
      }
    });
  }

  // ── Timings API ───────────────────────────────────────────────────────────
  private loadShowTimings(showId: number, date: Date): void {
  const url = `${environment.apiBaseUrl}/api/show-times/show-timings`;
  const payload = { showId, date: this.toIsoDate(date) };

  this.timingsLoading = true;
  this.showTimings = [];
  this.selectedTiming = null;

  this.http.post<ShowTimingApi[]>(url, payload).subscribe({
    next: (data) => {
      console.log('API DATA:', data); // 🔍 debug

      const list = data ?? [];

      const now = new Date();
      const isSelectedDateToday = this.isSameLocalDay(date, now);

      // ✅ filter ONLY if selected date is today
      const filtered = isSelectedDateToday
        ? list.filter(t => this.timeOnDate(t.startTime, date).getTime() > now.getTime())
        : list;

      this.showTimings = filtered.map(t => {
        const seatsLeft = t.maxSeats ?? 0;     // ✅ available seats
        const totalSeats = t.totalSeats ?? 0;  // ✅ total seats

        return {
          id: t.id,
          startTime: t.startTime,
          endTime: t.endTime,
          time: `${t.startTime} - ${t.endTime}`,
          seatsLeft,
          totalSeats,
          status: this.seatStatus(seatsLeft, totalSeats)
        };
      });

      this.timingsLoading = false;
    },
    error: (err) => {
      console.error('Failed to load show timings:', err);
      this.timingsLoading = false;
      this.showTimings = [];
    }
  });
}

  selectTiming(t: ShowTimingUI): void {
    this.selectedTiming = t;
  }

  // ── Calendar actions ──────────────────────────────────────────────────────
  selectDate(day: CalendarDay): void {
    if (!day.isCurrentMonth) return;
    if (day.isPast) return;
    if (!day.fullDate) return;

    this.selectedDate = new Date(day.fullDate);
    this.selectedTiming = null;

    this.generateCalendar();

    if (this.currentShowId == null) return;
    this.loadShowTimings(this.currentShowId, this.selectedDate);
  }

  generateCalendar(): void {
    const first = new Date(this.selectedYear, this.selectedMonth, 1);
    const last = new Date(this.selectedYear, this.selectedMonth + 1, 0);
    const prevLast = new Date(this.selectedYear, this.selectedMonth, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const selected = new Date(this.selectedDate);
    selected.setHours(0, 0, 0, 0);

    this.calendarDays = [];

    // Leading days (previous month)
    for (let i = first.getDay() - 1; i >= 0; i--) {
      this.calendarDays.push({
        date: prevLast.getDate() - i,
        isCurrentMonth: false,
        isToday: false,
        isSelected: false,
        isPast: true
      });
    }

    // Current month days
    for (let i = 1; i <= last.getDate(); i++) {
      const d = new Date(this.selectedYear, this.selectedMonth, i);
      d.setHours(0, 0, 0, 0);

      this.calendarDays.push({
        date: i,
        isCurrentMonth: true,
        isToday: d.getTime() === today.getTime(),
        isSelected: d.getTime() === selected.getTime(),
        isPast: d.getTime() < today.getTime(),
        fullDate: d
      });
    }

    // Trailing days (next month) to fill 6 rows (42 cells)
    for (let i = 1; this.calendarDays.length < 42; i++) {
      this.calendarDays.push({
        date: i,
        isCurrentMonth: false,
        isToday: false,
        isSelected: false,
        isPast: false
      });
    }
  }

  previousMonth(): void {
    if (this.selectedMonth === 0) {
      this.selectedMonth = 11;
      this.selectedYear--;
    } else {
      this.selectedMonth--;
    }
    this.generateCalendar();
  }

  nextMonth(): void {
    if (this.selectedMonth === 11) {
      this.selectedMonth = 0;
      this.selectedYear++;
    } else {
      this.selectedMonth++;
    }
    this.generateCalendar();
  }

  canNavigateToPreviousMonth(): boolean {
    const n = new Date();
    return !(this.selectedYear === n.getFullYear() && this.selectedMonth <= n.getMonth());
  }

  // ── Formatting ────────────────────────────────────────────────────────────
  formatDate(date: Date): string {
    return date.toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  formatShortDate(date: Date): string {
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  private toIsoDate(d: Date): string {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  private seatStatus(seatsLeft: number, total: number): 'high' | 'mid' | 'low' {
  if (!total) return 'low';

  const ratio = seatsLeft / total;

  if (ratio <= 0.2) return 'low';   // 🔴 almost full
  if (ratio <= 0.5) return 'mid';   // 🟡 filling fast
  return 'high';                   // 🟢 available
}
  private isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

private timeOnDate(timeStr: string, baseDate: Date): Date {
  // Supports "02:00 PM" and also "14:00"
  const m = timeStr.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!m) return new Date(baseDate); // fallback (won't pass filter usually)

  let hours = Number(m[1]);
  const minutes = Number(m[2]);
  const ampm = m[3]?.toUpperCase();

  if (ampm) {
    if (ampm === 'PM' && hours !== 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;
  }

  const d = new Date(baseDate);
  d.setHours(hours, minutes, 0, 0);
  return d;
}
}