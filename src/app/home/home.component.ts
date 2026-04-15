import { Component, OnInit, AfterViewInit, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { finalize } from 'rxjs';
import { BookingTicketServiceService } from '../services/booking-ticket-service.service';
import { ShowMasterTimeService } from '../services/show-master-time.service';
import { CommonService } from '../services/common.service';

interface ShowMasterDTO {
  showId: number;
  showName: string;
  description: string;
  durationMinutes: number;
  showType: '2D' | '3D';
  showLanguage: string;
  status: 'A' | 'I';
  imagePath: string;
}

interface Show {
  id: number;
  title: string;
  description: string;
  duration: string;
  type: '2D' | '3D';
  language: string;
  image: string;
  gradient: string;
  status: 'Active' | 'Inactive';
}



interface PlanetariumMasterResponse {
  planetariumId: number;
  name: string;
  city: string;
  status: 'A' | 'I';
  description: string;
  imagePath: string;
  established: string;
}

interface Planetarium {
  id: number;
  name: string;
  city: string;
  description: string;
  image: string;
  established: string;
  status: 'A' | 'I';
}

interface BackgroundMedia {
  type: 'video' | 'image';
  src: string;
}

interface BookingFormData {
  
  organizationName: string;
  contactPerson: string;
  email: string;
  mobile: string;
  idType: string;
  groupStrength: string;
  preferredTime: string;
  preferredDate: string;
  address: string;
  language: string;
  showType: string;
  showName: string;
  circumstance: string;
  remarks: string;
  groupType: string;
}

interface NotificationMasterDTO {
  notificationId: number;
  description: string;
  documentLink: string | null;
  status: 'A' | 'I';
  displayFromDate: string | null;
  displayToDate: string | null;
}

// Booking type shape returned by /api/booking-types
interface BookingTypeDTO {
  id: number;
  title: string;
  description: string;
  bookingKey: string;
  visitorRange: string;
  icon: string;
  priority: number;
}
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class HomeComponent implements OnInit, AfterViewInit {

  selectedShow: Show | null = null;
  currentSlide = 0;
  showWelcomePopup = false;

  showsCarouselIndex = 0;
  showsVisibleCount = 4;
  planetariumsCarouselIndex = 0;
  planetariumsVisibleCount = 2;
  isSpecialBookingModalOpen = false;
  hoveredCardIndex: number | null = null;
  isSubmitting = false;

  activeNotification: NotificationMasterDTO | null = null;

  // ── File attachment ────────────────────────────────────────────────────────
  attachedFile: File | null = null;

  backgroundMedia: BackgroundMedia[] = [
  { type: 'image', src: 'http://101.0.36.60:8080/assets/img4.jpg' },
    { type: 'image', src: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=1200&q=60' },
    { type: 'video', src: 'http://101.0.36.60:8080/assets/videos/v2.mp4' },
    { type: 'video', src: 'http://101.0.36.60:8080/assets/videos/v4.mp4' },
    { type: 'video', src: 'http://101.0.36.60:8080/assets/uservediocst.mp4' }
    
  ];

  shows: Show[] = [];

   splshows: Show[] = [];
  planetariums: Planetarium[] = [];
 bookingTypes: BookingTypeDTO[] = [];
  idTypes: any = [];

  timeSlots:any  = [];
  luanguages:any = [];
  showTypes:any  = [];

  bookingFormData: BookingFormData = {
    organizationName: '', contactPerson: '', email: '', mobile: '',
    idType: '', groupStrength: '', preferredTime: '', preferredDate: '',
    address: '', circumstance: '', remarks: '', language: '',
    showType: '', showName: '',
    groupType: ''
  };

  bullets: any;

  constructor(private router: Router, private http: HttpClient,  private bookingService: BookingTicketServiceService,
    private showMasterTime: ShowMasterTimeService,private commonService: CommonService
  ) {}

  // ── Lifecycle ──────────────────────────────────────────────────────────────
  ngOnInit(): void {
    document.documentElement.style.scrollBehavior = 'smooth';
       this.loadShowDimnesion();
    this.loadShowLanguage();
    this.updateVisibleCount();
    this.loadIdTypesAdult();
    this.loadShowStartTimes();
    this.loadShows();
    this.loadSpecialShows();
    this.loadPlanetariums();
    this.loadActiveNotification();
     this.loadBookingTypes();
    window.addEventListener('resize', () => this.updateVisibleCount());
  }

  ngAfterViewInit(): void {
    this.createStars();
    this.startBackgroundSlider();
    this.addScrollAnimations();
    this.setupLazyLoading();
    this.initializeVideos();
  }

  // ── Show selection auto-fill ───────────────────────────────────────────────
  // onShowSelected(selectedTitle: string): void {
  //   const matched = this.splshows.find(s => s.title === selectedTitle);
  //   if (matched) {
  //     this.bookingFormData.showType = matched.type;
  //     this.bookingFormData.language = matched.language;
  //   }
  // }
onShowSelected(selectedId: any): void {

  // ✅ Clear case
  if (!selectedId) {
    this.bookingFormData.showType = '';
    this.bookingFormData.language = '';
    return;
  }

  // ✅ Match using ID
  const matched = this.splshows.find(s => s.id == selectedId);

  if (matched) {
    this.bookingFormData.showType = matched.type;
    this.bookingFormData.language = matched.language;
  }
}
  
  // ── Booking type helpers ───────────────────────────────────────────────────
  // Uses bookingKey as the submitted value (e.g. "student_group")
  getBookingTypeValue(type: BookingTypeDTO): string {
    return type.bookingKey ?? String(type.id ?? '');
  }

  // Uses title as the display label (e.g. "Student Group")
  getBookingTypeLabel(type: BookingTypeDTO): string {
    return type.title ?? type.description ?? '';
  }

  // ── File handlers ──────────────────────────────────────────────────────────
  onDocumentSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    const maxSize = 5 * 1024 * 1024; // 5 MB

    if (file.size > maxSize) {
      alert('File size exceeds 5 MB. Please upload a smaller file.');
      input.value = '';
      return;
    }

    this.attachedFile = file;
    input.value = '';
  }

  removeAttachedFile(): void {
    this.attachedFile = null;
  }

  getFileIcon(name: string): string {
    const ext = name.split('.').pop()?.toLowerCase() || '';
    if (ext === 'pdf')                        return '📄';
    if (['jpg', 'jpeg', 'png'].includes(ext)) return '🖼️';
    if (['doc', 'docx'].includes(ext))        return '📝';
    return '📎';
  }

  getFileSizeStr(bytes: number): string {
    const kb = Math.round(bytes / 1024);
    return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
  }


    loadIdTypesAdult() {
    const type = 'General';
    this.bookingService.getIdTypes(type).subscribe({
      next: (res) => {
        this.idTypes = res;
      },
      error: (err) => {
        console.error('Error loading ID types', err);
      }
    });
  }

    loadShowStartTimes() {
    this.showMasterTime.getActiveShows().subscribe({
      next: data => {
        this.timeSlots = data;
      },
      error: err => console.error('Error loading show times', err)
    });
  }

  loadShowLanguage() {
  this.commonService.getShowLanguage().subscribe({
    next: data => {
      this.luanguages = data;
           // ✅ Set first value as selected
      // if (this.luanguages.length > 0) {
      //   this.bookingFormData.language = this.luanguages[0].type;
      // }
    },
    error: err => console.error('Error loading show language', err)
  });
}
loadShowDimnesion() {
  this.commonService.getShowDimnesion().subscribe({
    next: data => {
      this.showTypes = data;
              // ✅ Set first value as selected
      // if (this.showTypes.length > 0) {
      //   this.bookingFormData.showType = this.showTypes[0].type;
      // }
    },
    error: err => console.error('Error loading show Dimensin', err)
  });
}

  formatTime(time: string): string {
  const [hour, minute] = time.split(':');
  const date = new Date();
  date.setHours(+hour, +minute);

  return date
    .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
    .toUpperCase();   // 👈 THIS LINE
}
  // ── Submit ─────────────────────────────────────────────────────────────────
  handleSpecialBookingSubmit(): void {

    if (
      !this.bookingFormData.organizationName ||
      !this.bookingFormData.contactPerson    ||
      !this.bookingFormData.email            ||
      !this.bookingFormData.mobile           ||
      !this.bookingFormData.idType           ||
      !this.bookingFormData.groupStrength    ||
      !this.bookingFormData.preferredDate    ||
      !this.bookingFormData.preferredTime    ||
      !this.bookingFormData.address          ||
      !this.bookingFormData.showName         ||
      !this.bookingFormData.showType         ||
      !this.bookingFormData.groupType
    ) {
      alert('Please fill in all required fields');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.bookingFormData.email)) {
      alert('Please enter a valid email address');
      return;
    }

    const mobileDigits = this.bookingFormData.mobile.replace(/[^0-9]/g, '');
    if (!/^[0-9]{10}$/.test(mobileDigits)) {
      alert('Please enter a valid 10-digit mobile number');
      return;
    }

    const gs = parseInt(this.bookingFormData.groupStrength, 10);
    if (isNaN(gs) || gs < 1) {
      alert('Group strength must be at least 1');
      return;
    }

    this.isSubmitting = true;
    let groupType = this.bookingFormData.groupType;
     if (groupType === 'student_group') groupType = 'Student Group';
    if (groupType === 'general_group') groupType = 'General Group';

    // ── Build FormData so file is sent alongside fields ──
    const formData = new FormData();
    formData.append('organizationName', this.bookingFormData.organizationName.toUpperCase());
    formData.append('contactPerson',    this.bookingFormData.contactPerson.toUpperCase());
    formData.append('email',            this.bookingFormData.email.toLowerCase());
    formData.append('mobile',           mobileDigits);
    formData.append('idType',           this.bookingFormData.idType);
    formData.append('groupStrength',    String(gs));
    formData.append('preferredDate',    this.bookingFormData.preferredDate);
    formData.append('preferredTime',    this.bookingFormData.preferredTime);
    formData.append('language',         this.bookingFormData.language    || '');
    formData.append('showName',         this.bookingFormData.showName);
    formData.append('showType',         this.bookingFormData.showType);
    formData.append('address',          this.bookingFormData.address);
    formData.append('circumstance',     this.bookingFormData.circumstance || '');
    formData.append('remarks',          this.bookingFormData.remarks      || '');
    formData.append('groupType',        groupType);

    // ── Attach file only if selected ──
    if (this.attachedFile) {
      formData.append('document', this.attachedFile, this.attachedFile.name);
    }

    const url = `${environment.apiBaseUrl}/api/special-show-applications`;

    this.http.post(url, formData)
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: () => {
          alert('Application submitted successfully! Our team will review and contact you.');
          this.closeSpecialBookingModal();
          this.resetBookingForm();
        },
        error: (err) => {
          console.error('Submit failed', err);
          alert('Failed to submit application. Please try again.');
        }
      });
  }

  // ── Modal ──────────────────────────────────────────────────────────────────
  openSpecialBookingModal(): void {
    this.isSpecialBookingModalOpen = true;
    document.body.style.overflow = 'hidden';
  }

  closeSpecialBookingModal(): void {
    this.isSpecialBookingModalOpen = false;
    this.attachedFile = null;
    document.body.style.overflow = 'auto';
  }

  resetBookingForm(): void {
    this.bookingFormData = {
      organizationName: '', contactPerson: '', email: '', mobile: '',
      idType: '', groupStrength: '', preferredTime: '', preferredDate: '',
      address: '', circumstance: '', remarks: '', language: '',
      showType: '', showName: '',
      groupType: ''
    };
    this.attachedFile = null;
  }

  getTodayDate(): string {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  }

  // ── Carousel helpers ───────────────────────────────────────────────────────
  updateVisibleCount(): void {
    const width = window.innerWidth;
    if (width < 640)       this.showsVisibleCount = 1;
    else if (width < 900)  this.showsVisibleCount = 2;
    else if (width < 1200) this.showsVisibleCount = 3;
    else                   this.showsVisibleCount = 4;

    const maxShowsIndex = this.shows.length - this.showsVisibleCount;
    if (this.showsCarouselIndex > maxShowsIndex)
      this.showsCarouselIndex = Math.max(0, maxShowsIndex);

    this.planetariumsVisibleCount = width < 768 ? 1 : 2;
    const maxPlanetariumsIndex = this.planetariums.length - this.planetariumsVisibleCount;
    if (this.planetariumsCarouselIndex > maxPlanetariumsIndex)
      this.planetariumsCarouselIndex = Math.max(0, maxPlanetariumsIndex);
  }

  get showsPrevDisabled(): boolean { return this.showsCarouselIndex === 0; }
  get showsNextDisabled(): boolean { return this.showsCarouselIndex >= this.shows.length - this.showsVisibleCount; }
  get carouselDots(): number[] { return Array.from({ length: Math.max(1, this.shows.length - this.showsVisibleCount + 1) }, (_, i) => i); }
  prevShows(): void { if (!this.showsPrevDisabled) this.showsCarouselIndex--; }
  nextShows(): void { if (!this.showsNextDisabled) this.showsCarouselIndex++; }
  goToSlide(index: number): void { this.showsCarouselIndex = index; }
  getCardWidth(): string { return `calc((100% - ${(this.showsVisibleCount - 1) * 16}px) / ${this.showsVisibleCount})`; }
  getCarouselTransform(): string {
    const g = 16;
    const w = `(100% - ${(this.showsVisibleCount - 1) * g}px) / ${this.showsVisibleCount}`;
    return `translateX(calc(${this.showsCarouselIndex} * -1 * (${w} + ${g}px)))`;
  }

  get planetariumsPrevDisabled(): boolean { return this.planetariumsCarouselIndex === 0; }
  get planetariumsNextDisabled(): boolean { return this.planetariumsCarouselIndex >= this.planetariums.length - this.planetariumsVisibleCount; }
  get planetariumCarouselDots(): number[] { return Array.from({ length: Math.max(1, this.planetariums.length - this.planetariumsVisibleCount + 1) }, (_, i) => i); }
  prevPlanetariums(): void { if (!this.planetariumsPrevDisabled) this.planetariumsCarouselIndex--; }
  nextPlanetariums(): void { if (!this.planetariumsNextDisabled) this.planetariumsCarouselIndex++; }
  goToPlanetariumSlide(index: number): void { this.planetariumsCarouselIndex = index; }
  getPlanetariumCardWidth(): string { return `calc((100% - ${(this.planetariumsVisibleCount - 1) * 24}px) / ${this.planetariumsVisibleCount})`; }
  getPlanetariumCarouselTransform(): string {
    const g = 24;
    const w = `(100% - ${(this.planetariumsVisibleCount - 1) * g}px) / ${this.planetariumsVisibleCount}`;
    return `translateX(calc(${this.planetariumsCarouselIndex} * -1 * (${w} + ${g}px)))`;
  }

  // ── Misc ───────────────────────────────────────────────────────────────────
  closeWelcomePopup(): void  { this.showWelcomePopup = false; }
  closeModal(): void         { this.selectedShow = null; }

  initializeVideos(): void {
    setTimeout(() => {
      const videos = document.querySelectorAll('.bg-slide video');
      videos.forEach((video: any) => {
        video.muted = true; video.playsInline = true;
        video.loop = true; video.play().catch(() => {});
      });
    }, 100);
  }

  startBackgroundSlider(): void {
    setInterval(() => {
      this.currentSlide = (this.currentSlide + 1) % this.backgroundMedia.length;
    }, 5000);
  }

  createStars(): void {
    const container = document.getElementById('starsContainer');
    if (!container) return;
    container.innerHTML = '';
    for (let i = 0; i < 50; i++) {
      const star = document.createElement('div');
      star.className = 'floating-star';
      star.style.left = `${Math.random() * 100}%`;
      star.style.top  = `${Math.random() * 100}%`;
      star.style.animationDelay    = `${Math.random() * 3}s`;
      star.style.animationDuration = `${2 + Math.random() * 2}s`;
      container.appendChild(star);
    }
  }

  onCardHover(indexOrEvent: number | null | MouseEvent, isEntering?: boolean): void {
    if (typeof indexOrEvent === 'number' || indexOrEvent === null) {
      this.hoveredCardIndex = indexOrEvent;
    } else if (indexOrEvent instanceof MouseEvent) {
      const card = indexOrEvent.currentTarget as HTMLElement;
      if (isEntering) card.classList.add('card-hovered');
      else card.classList.remove('card-hovered');
    }
  }

  setupLazyLoading(): void {
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          img.src = img.dataset['src'] || '';
          img.removeAttribute('data-src');
          imageObserver.unobserve(img);
        }
      });
    });
    images.forEach(img => imageObserver.observe(img));
  }

  addScrollAnimations(): void {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

    setTimeout(() => {
      document.querySelectorAll(
        '.show-card, .visitor-card, .stat-card-inline, .special-group-card, .planetarium-carousel-card'
      ).forEach(el => observer.observe(el));
    }, 50);
  }

  scrollToSection(sectionId: string): void {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  navigateToFullBooking(): void { this.router.navigate(['/full-booking']); }

  // bookShow(show: Show): void {
  //   this.router.navigate(['/booking'], {
  //     queryParams: { showId: show.id, showTitle: show.title }
  //   });
  // }

  bookShow(show: Show): void {
  this.router.navigate(['/booking-wizard'], {
    queryParams: { showId: Number(show.id) }
  });
}
  viewPlanetariumDetails(planetarium: Planetarium): void { alert(`View details for ${planetarium.name}`); }
  bookPlanetarium(planetarium: Planetarium): void {
    this.router.navigate(['/booking'], { queryParams: { planetariumId: planetarium.id } });
  }
  getDirections(): void {
    window.open('https://maps.google.com/?q=Indira+Gandhi+Planetarium+Lucknow', '_blank');
  }

  // ── API loaders ────────────────────────────────────────────────────────────
  private loadShows(): void {
    const url = `${environment.apiBaseUrl}/api/shows/fetch-show`;
    this.http.get<ShowMasterDTO[]>(url).subscribe({
      next: (data) => {
        const active = (data ?? []).filter(s => s.status === 'A');
        this.shows = active.map(s => ({
          id:          s.showId,
          title:       s.showName,
          description: s.description ?? '',
          duration:    `${s.durationMinutes} mins`,
          type:        s.showType,
          language:    s.showLanguage,
          image:       s.imagePath
            ? `${environment.apiBaseUrl}/${s.imagePath}`
            : 'assets/show5.jpg',
          gradient: 'from-slate-900',
          status:   'Active',
        }));
        this.showsCarouselIndex = 0;
      },
      error: (err) => {
        console.error('Failed to load shows:', err);
        this.shows = [];
      }
    });
  }
  private loadSpecialShows(): void {
    const url = `${environment.apiBaseUrl}/api/shows/fetch-special-show`;
    this.http.get<ShowMasterDTO[]>(url).subscribe({
      next: (data) => {
        const active = (data ?? []).filter(s => s.status === 'A');
        this.splshows = active.map(s => ({
          id:          s.showId,
          title:       s.showName,
          description: s.description ?? '',
          duration:    `${s.durationMinutes} mins`,
          type:        s.showType,
          language:    s.showLanguage,
          image:       s.imagePath
            ? `${environment.apiBaseUrl}/${s.imagePath}`
            : 'assets/show5.jpg',
          gradient: 'from-slate-900',
          status:   'Active',
        }));
        this.showsCarouselIndex = 0;
      },
      error: (err) => {
        console.error('Failed to load shows:', err);
        this.shows = [];
      }
    });
  }


  private loadPlanetariums(): void {
    const url = `${environment.apiBaseUrl}/api/planetariums`;
    this.http.get<PlanetariumMasterResponse[]>(url).subscribe({
      next: (data) => {
        this.planetariums = (data ?? []).map(p => ({
          id:          p.planetariumId,
          name:        p.name,
          city:        p.city,
          description: p.description ?? '',
          established: p.established ?? '',
          status:      p.status,
          image:       p.imagePath
            ? `${environment.apiBaseUrl}/${p.imagePath}`
            : 'assets/placeholder-planetarium.jpg'
        }));
        this.planetariumsCarouselIndex = 0;
      },
      error: (err) => {
        console.error('Failed to load planetariums:', err);
        this.planetariums = [];
      }
    });
  }

  private loadActiveNotification(): void {
    const url = `${environment.apiBaseUrl}/api/notifications/active`;
    this.http.get<NotificationMasterDTO[]>(url).subscribe({
      next: (data) => {
        const list = data ?? [];
        if (list.length > 0) {
          this.activeNotification = list[0];
          this.showWelcomePopup   = true;
        } else {
          this.activeNotification = null;
          this.showWelcomePopup   = false;
        }
      },
      error: (err) => {
        console.error('Failed to load active notifications:', err);
        this.activeNotification = null;
        this.showWelcomePopup   = false;
      }
    });
  }

  openNotificationDocument(): void {
    const link = this.activeNotification?.documentLink;
    if (!link) return;
    const url = link.startsWith('http')
      ? link
      : `${environment.apiBaseUrl}/${link.replace(/^\/+/, '')}`;
    window.open(url, '_blank');
  }

  getNotificationBullets(desc: string | null | undefined): string[] {
    if (!desc) return [];
    return desc.split('.').map(s => s.trim()).filter(s => s.length > 0);
  }

    // FIX: correct API path /api/booking-types + typed BookingTypeDTO[]
  private loadBookingTypes(): void {
    const url = `${environment.apiBaseUrl}/api/special-booking-types`;
    this.http.get<BookingTypeDTO[]>(url).subscribe({
      next:  (data) => { this.bookingTypes = data ?? []; },
      error: (err)  => {
        console.error('Failed to load booking types:', err);
        this.bookingTypes = [];
      }
    });
  }

openDetails(show: any) {
  this.selectedShow = show;
}
}


// // home.component.ts - COMPLETE WITH SPECIAL BOOKING + PLANETARIUMS CAROUSEL
// import { Component, OnInit, AfterViewInit, ViewEncapsulation } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { Router } from '@angular/router';
// import { HttpClient } from '@angular/common/http';
// import { environment } from '../../environments/environment';
// import { finalize } from 'rxjs';


// // Backend response
// interface ShowMasterDTO {
//   showId: number;
//   showName: string;
//   description: string;
//   durationMinutes: number;
//   showType: '2D' | '3D';
//   showLanguage: string;
//   status: 'A' | 'I';
//   imagePath: string; // "show_image/abc.jpg"
// }

// // UI model used in HTML
// interface Show {
//   id: number;
//   title: string;
//   description: string;
//   duration: string;
//   type: '2D' | '3D';
//   language: string;
//   image: string;
//   gradient: string;
//   status: 'Active' | 'Inactive';
// }

// interface PlanetariumMasterResponse {
//   planetariumId: number;
//   name: string;
//   city: string;
//   status: 'A' | 'I';
//   description: string;
//   imagePath: string;     // e.g. "show_image/cst.png"
//   established: string;
// }

// interface Planetarium {
//   id: number;
//   name: string;
//   city: string;
//   description: string;
//   image: string;         // full URL used by <img>
//   established: string;
//   status: 'A' | 'I';
// }

// interface BackgroundMedia {
//   type: 'video' | 'image';
//   src: string;
// }

// interface BookingFormData {
//   organizationName: string;
//   contactPerson: string;
//   email: string;
//   mobile: string;
//   idType: string;
//   groupStrength: string;
//   preferredTime: string;
//   preferredDate: string;
//   address: string;
//   language: string; // new field
//   showType: string;
//   circumstance: string;
//   remarks: string;
// }

// interface NotificationMasterDTO {
//   notificationId: number;
//   description: string;
//   documentLink: string | null; // e.g. "notification_docs/family_id.pdf"
//   status: 'A' | 'I';
//   displayFromDate: string | null; // ISO date e.g. "2026-03-17"
//   displayToDate: string | null;
// }

// @Component({
//   selector: 'app-home',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   templateUrl: './home.component.html',
//   styleUrls: ['./home.component.css'],
//   encapsulation: ViewEncapsulation.None
// })
// export class HomeComponent implements OnInit, AfterViewInit {
//   // selectedShow: Show | null = null;
//   selectedShow: ShowMasterDTO | null = null;
//   currentSlide = 0;
//   showWelcomePopup = false;

//   showsCarouselIndex = 0;
//   showsVisibleCount = 4;
//   planetariumsCarouselIndex = 0;
//   planetariumsVisibleCount = 2;
//   isSpecialBookingModalOpen = false;
//   hoveredCardIndex: number | null = null;

//   activeNotification: NotificationMasterDTO | null = null;

//   backgroundMedia: BackgroundMedia[] = [
//     { type: 'image', src: '/assets/img4.jpg' },
//     { type: 'image', src: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=1200&q=60' },
//     { type: 'video', src: '/assets/videos/v2.mp4' },
//     { type: 'video', src: '/assets/videos/v4.mp4' },
//     { type: 'video', src: '/assets/uservediocst.mp4' }
//   ];

//   shows: Show[] = [];
//   // shows: Show[] = [
//   //   { id: 1, title: 'Journey Through Solar System', description: 'Explore the planets, moons, and other celestial bodies in our solar system.', duration: '45 mins', type: '2D', language: 'हिंदी', image: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=400&h=250&fit=crop&q=60', gradient: 'from-orange-900', status: 'Active', price: 150 },
//   //   { id: 2, title: 'Birth of Stars', description: 'Witness the spectacular birth and evolution of stars across the universe.', duration: '40 mins', type: '3D', language: 'EN', image: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=400&h=250&fit=crop&q=60', gradient: 'from-blue-900', status: 'Active', price: 200 },
//   //   { id: 3, title: 'Black Holes Mystery', description: 'Dive into the enigmatic world of black holes and their incredible gravity.', duration: '50 mins', type: '2D', language: 'EN', image: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=400&h=250&fit=crop&q=60', gradient: 'from-slate-900', status: 'Active', price: 150 },
//   //   { id: 4, title: 'Cosmic Journey', description: 'Travel through galaxies and explore the vast cosmos beyond imagination.', duration: '55 mins', type: '3D', language: 'हिंदी', image: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=400&h=250&fit=crop&q=60', gradient: 'from-purple-900', status: 'Active', price: 200 },
//   //   { id: 5, title: 'Life Among the Stars', description: 'Search for life beyond Earth and discover exoplanets in distant systems.', duration: '45 mins', type: '2D', language: 'EN', image: 'https://images.unsplash.com/photo-1581822261290-991b38693d1b?w=400&h=250&fit=crop&q=60', gradient: 'from-green-900', status: 'Active', price: 150 },
//   //   { id: 6, title: 'Aurora Skies', description: 'Experience the breathtaking beauty of polar auroras and atmospheric wonders.', duration: '35 mins', type: '3D', language: 'हिंदी', image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=400&h=250&fit=crop&q=60', gradient: 'from-teal-900', status: 'Active', price: 200 },
//   //   { id: 7, title: 'Moon Landing', description: 'Relive the historic Apollo missions and explore the lunar surface up close.', duration: '50 mins', type: '2D', language: 'EN', image: 'https://images.unsplash.com/photo-1503416997304-7f8bf166c121?w=400&h=250&fit=crop&q=60', gradient: 'from-gray-900', status: 'Active', price: 150 },
//   //   { id: 8, title: 'Dark Matter Universe', description: 'Uncover the mysteries of dark matter and dark energy shaping our cosmos.', duration: '60 mins', type: '3D', language: 'हिंदी', image: 'https://images.unsplash.com/photo-1465101162946-4377e57745c3?w=400&h=250&fit=crop&q=60', gradient: 'from-indigo-900', status: 'Active', price: 200 }
//   // ];

//    planetariums: Planetarium[] =[]
//   // planetariums: Planetarium[] = [
//   //   {
//   //     id: 1, name: 'Indira Gandhi Planetarium',
//   //     location: 'Lucknow', city: 'Lucknow', 
//   //     // state: 'Uttar Pradesh',
//   //     description: 'Located in the heart of Lucknow, this premier planetarium offers state-of-the-art 2D and 3D shows under the Council of Science and Technology, U.P.',
//   //     image: '/assets/img4.jpg', 
//   //     // color: 'from-orange-500',
//   //     // borderColor: 'orange',
//   //     // capacity: 250,
//   //     established: '1993',
//   //     // features: ['3D Shows', 'Digital Projection', 'Science Park', 'Interactive Exhibits'],
//   //     status: "A"
//   //   },
//   //   {
//   //     id: 2, name: 'Veer Bahadur Singh Planetarium',
//   //     location: 'Gorakhpur', city: 'Gorakhpur',
//   //     //  state: 'Uttar Pradesh',
//   //     description: 'One of the oldest planetariums in the region, offering captivating sky shows and astronomy workshops across eastern Uttar Pradesh.',
//   //     image: '/assets/Veer Bahadur Singh Planetarium.jpg',
//   //     //  color: 'from-cyan-500', borderColor: 'cyan',
//   //     // capacity: 180, 
//   //     established: '1979',
//   //     // features: ['2D/3D Shows', 'Sky Observation', 'Astronomy Workshops', 'Telescope Viewing'],
//   //     status: "I"
//   //   },
//   //   {
//   //     id: 3, name: 'Aryabhatt Planetarium',
//   //     location: 'Rampur', city: 'Rampur', 
//   //     // state: 'Uttar Pradesh',
//   //     description: 'Named after the legendary Indian astronomer Aryabhatt, featuring HD projection technology and immersive educational programs.',
//   //     image: '/assets/Aryabhatt.jpg',
//   //     //  color: 'from-purple-500', borderColor: 'purple',
//   //     // capacity: 200, 
//   //     established: '2015',
//   //     // features: ['HD Projection', 'Educational Programs', 'Night Sky Shows', 'Science Exhibits'],
//   //     status: "A"
//   //   },
//   //   {
//   //     id: 4, name: 'Nehru Planetarium',
//   //     location: 'Allahabad', city: 'Allahabad',
//   //     //  state: 'Uttar Pradesh',
//   //     description: 'Located in the historic Anand Bhawan complex, combining heritage with modern astronomy and housing an active astronomy club.',
//   //     image: '/assets/Nehru Planetarium.webp',
//   //     //  color: 'fro
      
//   //     established: '1979',
//   //     // features: ['Sky Shows', 'Telescope Viewing', 'Workshops', 'Astronomy Club'],
//   //     status: "A"
//   //   }
//   // ];

//   idTypes = [
//     { value: 'aadhar', label: 'Aadhar Card' }, { value: 'pan', label: 'PAN Card' },
//     { value: 'voter', label: 'Voter ID' }, { value: 'passport', label: 'Passport' },
//     { value: 'driving', label: 'Driving License' }
//   ];

//   timeSlots = ['10:00 AM', '11:30 AM', '01:00 PM', '02:30 PM', '04:00 PM', '05:30 PM'];
//   luanguages = ['Hindi','English'];
//   showTypes = ['2D','3D'];



//   bookingFormData: BookingFormData = {
//     organizationName: '', contactPerson: '', email: '', mobile: '',
//     idType: '', groupStrength: '', preferredTime: '', preferredDate: '',
//     address: '', circumstance: '', remarks: '',language:'', showType: ''
//   };
// bullets: any;

//   constructor(private router: Router, private http: HttpClient) {}

//   ngOnInit(): void {
//     document.documentElement.style.scrollBehavior = 'smooth';
//     this.updateVisibleCount();
//     this.loadShows();
//     this.loadPlanetariums();
//     window.addEventListener('resize', () => this.updateVisibleCount());
//     this.loadActiveNotification();
//   }

//   updateVisibleCount(): void {
//     const width = window.innerWidth;
//     if (width < 640)       this.showsVisibleCount = 1;
//     else if (width < 900)  this.showsVisibleCount = 2;
//     else if (width < 1200) this.showsVisibleCount = 3;
//     else                   this.showsVisibleCount = 4;
//     const maxShowsIndex = this.shows.length - this.showsVisibleCount;
//     if (this.showsCarouselIndex > maxShowsIndex) this.showsCarouselIndex = Math.max(0, maxShowsIndex);
//     this.planetariumsVisibleCount = width < 768 ? 1 : 2;
//     const maxPlanetariumsIndex = this.planetariums.length - this.planetariumsVisibleCount;
//     if (this.planetariumsCarouselIndex > maxPlanetariumsIndex) this.planetariumsCarouselIndex = Math.max(0, maxPlanetariumsIndex);
//   }

//   get showsPrevDisabled(): boolean { return this.showsCarouselIndex === 0; }
//   get showsNextDisabled(): boolean { return this.showsCarouselIndex >= this.shows.length - this.showsVisibleCount; }
//   get carouselDots(): number[] { return Array.from({ length: Math.max(1, this.shows.length - this.showsVisibleCount + 1) }, (_, i) => i); }
//   prevShows(): void { if (!this.showsPrevDisabled) this.showsCarouselIndex--; }
//   nextShows(): void { if (!this.showsNextDisabled) this.showsCarouselIndex++; }
//   goToSlide(index: number): void { this.showsCarouselIndex = index; }
//   getCardWidth(): string { return `calc((100% - ${(this.showsVisibleCount - 1) * 16}px) / ${this.showsVisibleCount})`; }
//   getCarouselTransform(): string { const g = 16; const w = `(100% - ${(this.showsVisibleCount-1)*g}px) / ${this.showsVisibleCount}`; return `translateX(calc(${this.showsCarouselIndex} * -1 * (${w} + ${g}px)))`; }

//   get planetariumsPrevDisabled(): boolean { return this.planetariumsCarouselIndex === 0; }
//   get planetariumsNextDisabled(): boolean { return this.planetariumsCarouselIndex >= this.planetariums.length - this.planetariumsVisibleCount; }
//   get planetariumCarouselDots(): number[] { return Array.from({ length: Math.max(1, this.planetariums.length - this.planetariumsVisibleCount + 1) }, (_, i) => i); }
//   prevPlanetariums(): void { if (!this.planetariumsPrevDisabled) this.planetariumsCarouselIndex--; }
//   nextPlanetariums(): void { if (!this.planetariumsNextDisabled) this.planetariumsCarouselIndex++; }
//   goToPlanetariumSlide(index: number): void { this.planetariumsCarouselIndex = index; }
//   getPlanetariumCardWidth(): string { return `calc((100% - ${(this.planetariumsVisibleCount - 1) * 24}px) / ${this.planetariumsVisibleCount})`; }
//   getPlanetariumCarouselTransform(): string { const g = 24; const w = `(100% - ${(this.planetariumsVisibleCount-1)*g}px) / ${this.planetariumsVisibleCount}`; return `translateX(calc(${this.planetariumsCarouselIndex} * -1 * (${w} + ${g}px)))`; }

//   closeWelcomePopup(): void { this.showWelcomePopup = false; }

//   ngAfterViewInit(): void {
//     this.createStars();
//     this.startBackgroundSlider();
//     this.addScrollAnimations();
//     this.setupLazyLoading();
//     this.initializeVideos();
//   }

//   initializeVideos(): void {
//     setTimeout(() => {
//       const videos = document.querySelectorAll('.bg-slide video');
//       videos.forEach((video: any) => { video.muted = true; video.playsInline = true; video.loop = true; video.play().catch(() => {}); });
//     }, 100);
//   }

//   startBackgroundSlider(): void {
//     setInterval(() => { this.currentSlide = (this.currentSlide + 1) % this.backgroundMedia.length; }, 5000);
//   }

//   createStars(): void {
//     const container = document.getElementById('starsContainer');
//     if (!container) return;
//     container.innerHTML = '';
//     for (let i = 0; i < 50; i++) {
//       const star = document.createElement('div');
//       star.className = 'floating-star';
//       star.style.left = `${Math.random() * 100}%`;
//       star.style.top = `${Math.random() * 100}%`;
//       star.style.animationDelay = `${Math.random() * 3}s`;
//       star.style.animationDuration = `${2 + Math.random() * 2}s`;
//       container.appendChild(star);
//     }
//   }

//   onCardHover(indexOrEvent: number | null | MouseEvent, isEntering?: boolean): void {
//     if (typeof indexOrEvent === 'number' || indexOrEvent === null) {
//       this.hoveredCardIndex = indexOrEvent;
//     } else if (indexOrEvent instanceof MouseEvent) {
//       const card = indexOrEvent.currentTarget as HTMLElement;
//       if (isEntering) card.classList.add('card-hovered');
//       else card.classList.remove('card-hovered');
//     }
//   }

//   setupLazyLoading(): void {
//     const images = document.querySelectorAll('img[data-src]');
//     const imageObserver = new IntersectionObserver((entries) => {
//       entries.forEach(entry => {
//         if (entry.isIntersecting) {
//           const img = entry.target as HTMLImageElement;
//           img.src = img.dataset['src'] || '';
//           img.removeAttribute('data-src');
//           imageObserver.unobserve(img);
//         }
//       });
//     });
//     images.forEach(img => imageObserver.observe(img));
//   }

//   addScrollAnimations(): void {
//     const observer = new IntersectionObserver((entries) => {
//       entries.forEach(entry => {
//         if (entry.isIntersecting) { entry.target.classList.add('animate-in'); observer.unobserve(entry.target); }
//       });
//     }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
//     setTimeout(() => {
//       document.querySelectorAll('.show-card, .visitor-card, .stat-card-inline, .special-group-card, .planetarium-carousel-card')
//         .forEach(el => observer.observe(el));
//     }, 50);
//   }

//   scrollToSection(sectionId: string): void {
//     document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
//   }

//   navigateToFullBooking(): void { this.router.navigate(['/full-booking']); }
// //   bookShow(show: Show): void {
// //   this.router.navigate(['/booking'], {
// //     queryParams: { showId: show.id, showTitle: show.title }
// //   });
// // }
// bookShow(show: Show): void {
//   this.router.navigate(['/booking-wizard'], {
//     queryParams: { showId: Number(show.id) }
//   });
// }
//   closeModal(): void { this.selectedShow = null; }
//   viewPlanetariumDetails(planetarium: Planetarium): void { alert(`View details for ${planetarium.name}`); }
//   bookPlanetarium(planetarium: Planetarium): void { this.router.navigate(['/booking'], { queryParams: { planetariumId: planetarium.id } }); }
//   getDirections(): void { window.open('https://maps.google.com/?q=Indira+Gandhi+Planetarium+Lucknow', '_blank'); }

//   openSpecialBookingModal(): void { this.isSpecialBookingModalOpen = true; document.body.style.overflow = 'hidden'; }
//   closeSpecialBookingModal(): void { this.isSpecialBookingModalOpen = false; document.body.style.overflow = 'auto'; }

//   // handleSpecialBookingSubmit(): void {
//   //   if (!this.bookingFormData.organizationName || !this.bookingFormData.contactPerson ||
//   //       !this.bookingFormData.email || !this.bookingFormData.mobile ||
//   //       !this.bookingFormData.idType || !this.bookingFormData.groupStrength ||
//   //       !this.bookingFormData.preferredDate || !this.bookingFormData.preferredTime ||
//   //       !this.bookingFormData.address) {
//   //     alert('Please fill in all required fields'); return;
//   //   }
//   //   if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.bookingFormData.email)) { alert('Please enter a valid email address'); return; }
//   //   if (!/^[0-9]{10}$/.test(this.bookingFormData.mobile.replace(/[^0-9]/g, ''))) { alert('Please enter a valid 10-digit mobile number'); return; }
//   //   if (parseInt(this.bookingFormData.groupStrength) < 1) { alert('Group strength must be at least 1'); return; }
//   //   alert('Application submitted successfully! Our team will review and contact you.');
//   //   this.closeSpecialBookingModal();
//   //   this.resetBookingForm();
//   // }

  
// resetBookingForm(): void {
//     this.bookingFormData = { organizationName: '', contactPerson: '', email: '', mobile: '', idType: '', groupStrength: '', preferredTime: '', preferredDate: '', address: '', circumstance: '', remarks: '', language:'', showType: '' };
//   }
//   getTodayDate(): string {
//     const t = new Date();
//     return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;
//   }

//   // [[[[[[[[[[[[[[[new code on 17 mar]]]]]]]]]]]]]]]

//   private loadShows(): void {
//   // new endpoint (planetarium default = 1 in DB function)
//   const url = `${environment.apiBaseUrl}/api/shows/fetch-show`;

//   this.http.get<ShowMasterDTO[]>(url).subscribe({
//     next: (data) => {
//       const list = data ?? [];

//       // If backend function/controller already returns only Active, this filter is optional.
//       const active = list.filter(s => s.status === 'A');

//       this.shows = active.map((s, i) => ({
//         id: s.showId,
//         title: s.showName,
//         description: s.description ?? '',
//         duration: `${s.durationMinutes} mins`,
//         type: s.showType,
//         language: s.showLanguage,
//         image: s.imagePath ? `${environment.apiBaseUrl}/${s.imagePath}` : 'assets/show5.jpg',
//         gradient: 'from-slate-900',
//         status: 'Active',
//       }));

//       this.showsCarouselIndex = 0;
//     },
//     error: (err) => {
//       console.error('Failed to load shows:', err);
//       this.shows = [];
//     }
//   });
// }

// private loadPlanetariums(): void {
//   const url = `${environment.apiBaseUrl}/api/planetariums`;

//   this.http.get<PlanetariumMasterResponse[]>(url).subscribe({
//     next: (data) => {
//       const list = data ?? [];

//       this.planetariums = list.map(p => ({
//         id: p.planetariumId,
//         name: p.name,
//         city: p.city,
//         description: p.description ?? '',
//         established: p.established ?? '',
//         status: p.status,
//         image: p.imagePath
//           ? `${environment.apiBaseUrl}/${p.imagePath}`   // -> http://localhost:8080/show_image/xxx.png
//           : 'assets/placeholder-planetarium.jpg'
//       }));

//       this.planetariumsCarouselIndex = 0; // if you use this in your carousel
//     },
//     error: (err) => {
//       console.error('Failed to load planetariums:', err);
//       this.planetariums = [];
//     }
//   });
// }

// private loadActiveNotification(): void {
//     const url = `${environment.apiBaseUrl}/api/notifications/active`;

//     this.http.get<NotificationMasterDTO[]>(url).subscribe({
//       next: (data) => {
//         const list = data ?? [];

//         if (list.length > 0) {
//           this.activeNotification = list[0]; // show latest/first
//           this.showWelcomePopup = true;
//         } else {
//           this.activeNotification = null;
//           this.showWelcomePopup = false;
//         }
//       },
//       error: (err) => {
//         console.error('Failed to load active notifications:', err);
//         this.activeNotification = null;
//         this.showWelcomePopup = false;
//       }
//     });
//   }

//     /** Call this on link/button click to open PDF in new tab */
//   openNotificationDocument(): void {
//     const link = this.activeNotification?.documentLink;
//     if (!link) return;

//     // if backend stores relative path: "notification_docs/x.pdf"
//     // this becomes: http://localhost:8080/notification_docs/x.pdf
//     const url = link.startsWith('http')
//       ? link
//       : `${environment.apiBaseUrl}/${link.replace(/^\/+/, '')}`;

//     window.open(url, '_blank');
//   }

//   getNotificationBullets(desc: string | null | undefined): string[] {
//   if (!desc) return [];

//   return desc
//     .split('.')                 // split by full stop
//     .map(s => s.trim())
//     .filter(s => s.length > 0);
// }
// isSubmitting = false;
// handleSpecialBookingSubmit(): void {
//     // required fields (based on your form + backend)
   
//     if (
//       !this.bookingFormData.organizationName ||
//       !this.bookingFormData.contactPerson ||
//       !this.bookingFormData.email ||
//       !this.bookingFormData.mobile ||
//       !this.bookingFormData.idType ||
//       !this.bookingFormData.groupStrength ||
//       !this.bookingFormData.preferredDate ||
//       !this.bookingFormData.preferredTime ||
//       !this.bookingFormData.address ||
//       !this.bookingFormData.showType
//     ) {
//       alert('Please fill in all required fields');
//       return;
//     }

//     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.bookingFormData.email)) {
//       alert('Please enter a valid email address');
//       return;
//     }

//     const mobileDigits = this.bookingFormData.mobile.replace(/[^0-9]/g, '');
//     if (!/^[0-9]{10}$/.test(mobileDigits)) {
//       alert('Please enter a valid 10-digit mobile number');
//       return;
//     }

//     const gs = parseInt(this.bookingFormData.groupStrength, 10);
//     if (isNaN(gs) || gs < 1) {
//       alert('Group strength must be at least 1');
//       return;
//     }

//     // payload must match Spring DTO field names exactly
//     const payload: BookingFormData = {
//       ...this.bookingFormData,
//       mobile: mobileDigits,
//       groupStrength: String(gs)
//     };

//     this.isSubmitting = true;
//     const url = `${environment.apiBaseUrl}/api/special-show-applications`;

//     this.http.post<BookingFormData>(url, payload)
//       .pipe(finalize(() => (this.isSubmitting = false)))
//       .subscribe({
//         next: (res) => {
//           alert('Application submitted successfully! Our team will review and contact you.');
//           this.closeSpecialBookingModal();
//           this.resetBookingForm();
//           // optional: console.log('Saved id:', res.id);
//         },
//         error: (err) => {
//           console.error('Submit failed', err);
//           // Spring validation errors may come as err.error (object). Keep message simple:
//           alert('Failed to submit application. Please try again.');
//         }
//       });

// }
// }