import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Planetarium {
  id: number; name: string; location: string; city: string; image: string; timing: string;
}
interface ShowTheme {
  id: number; name: string; description: string; duration: number; image: string;
  selectedType: '2D' | '3D'; selectedLanguage: 'hindi' | 'english';
}
interface ShowTiming {
  id: number; time: string; seatsLeft: number; totalSeats: number; status: 'high' | 'medium' | 'low';
}
interface VisitorCounts {
  childGeneral: number; childDivyang: number;
  studentGeneral: number; studentDivyang: number;
  adultGeneral: number; adultDivyang: number;
}
interface ChildRow   { name: string; age: number | null; certNo: string; dob: string; file?: File; }
interface StudentRow { name: string; age: number | null; idType: string; idNumber: string; certFile?: File; }
interface AdultRow   { name: string; mobile: string; aadharNo: string; aadharFile?: File; }
interface DivyangRow { name: string; age: number | null; category: 'child' | 'student' | 'adult'; certFile?: File; }
interface ContactForm { name: string; email: string; phone: string; idType: string; address: string; idFile?: File; }
interface GroupInfo {
  fullName: string; schoolName: string; schoolAddress: string;
  leaderName: string; orgName: string; address: string;
  mobile: string; email: string; docType: string; certFile?: File;
}

export type BookingType = 'general' | 'student_group' | 'general_group';
export type PaymentMethod = 'online' | 'counter';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking.component.html',
  styleUrls: ['./booking.component.css']
})
export class BookingComponent implements OnInit {

  // Steps: 1 = Date & Time  |  2 = Details & Payment  |  3 = Booking Confirmed
  currentStep = 1;

  // ── Planetariums ─────────────────────────────────────────────────────────
  planetariums: Planetarium[] = [
    { id: 1, name: 'Indira Gandhi Planetarium', location: 'Lucknow, Uttar Pradesh', city: 'Lucknow',    image: 'assets/img4.jpg',                                                                   timing: '10:00 AM – 6:00 PM' },
    { id: 2, name: 'Nehru Planetarium',          location: 'New Delhi',              city: 'Delhi',       image: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=500',               timing: '9:30 AM – 5:30 PM'  },
    { id: 3, name: 'Birla Planetarium',          location: 'Kolkata, West Bengal',   city: 'Kolkata',     image: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=500',               timing: '10:00 AM – 5:00 PM' },
    { id: 4, name: 'B.M. Birla Planetarium',     location: 'Hyderabad, Telangana',   city: 'Hyderabad',   image: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=500',               timing: '11:00 AM – 7:00 PM' },
    { id: 5, name: 'Jawaharlal Nehru Planetarium',location: 'Bangalore, Karnataka',  city: 'Bangalore',   image: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=500',               timing: '10:00 AM – 5:30 PM' },
    { id: 6, name: 'Pt. J.N. Planetarium',       location: 'Allahabad, Uttar Pradesh',city:'Allahabad',  image: 'https://images.unsplash.com/photo-1581822261290-991b38693d1b?w=500',               timing: '10:00 AM – 5:00 PM' },
  ];

  // Single planetarium index (one shown at a time)
  currentPlanetariumIndex = 0;
  get selectedPlanetarium(): Planetarium { return this.planetariums[this.currentPlanetariumIndex]; }

  // Navigate planetarium carousel
  prevPlanetarium(): void {
    this.currentPlanetariumIndex =
      (this.currentPlanetariumIndex - 1 + this.planetariums.length) % this.planetariums.length;
  }
  nextPlanetarium(): void {
    this.currentPlanetariumIndex =
      (this.currentPlanetariumIndex + 1) % this.planetariums.length;
  }
  selectPlanetariumByDot(idx: number): void { this.currentPlanetariumIndex = idx; }

  // ── Show Themes ───────────────────────────────────────────────────────────
  showThemes: ShowTheme[] = [
    { id:1, name:'Journey Through Solar System', description:'Explore the planets, moons, and other celestial bodies in our solar system', duration:45, image:'https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?w=600', selectedType:'2D', selectedLanguage:'hindi'   },
    { id:2, name:'Birth of Stars',               description:'Witness the spectacular birth and evolution of stars across the universe',    duration:40, image:'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=600', selectedType:'3D', selectedLanguage:'english' },
    { id:3, name:'Black Holes Mystery',           description:'Dive into the enigmatic world of black holes and their incredible gravity',   duration:50, image:'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=600', selectedType:'2D', selectedLanguage:'english' },
    { id:4, name:'Cosmic Journey',                description:'Travel through galaxies and explore the vast cosmos beyond imagination',       duration:55, image:'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=600', selectedType:'3D', selectedLanguage:'hindi'   },
    { id:5, name:'Nebula Wonders',                description:'Discover the beautiful nebulae and star-forming regions of our galaxy',       duration:45, image:'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=600', selectedType:'2D', selectedLanguage:'hindi'   },
    { id:6, name:'Deep Space Exploration',        description:'Journey to the edge of the observable universe and beyond',                   duration:60, image:'https://images.unsplash.com/photo-1581822261290-991b38693d1b?w=600', selectedType:'3D', selectedLanguage:'english' },
  ];
  selectedShowTheme: ShowTheme      = this.showThemes[0];
  showType: '2D' | '3D'             = this.showThemes[0].selectedType;
  showLanguage: 'hindi' | 'english' = this.showThemes[0].selectedLanguage;

  // ── Timings ───────────────────────────────────────────────────────────────
  showTimings: ShowTiming[] = [
    { id:1, time:'10:00 AM', seatsLeft:55,  totalSeats:250, status:'medium' },
    { id:2, time:'12:00 PM', seatsLeft:22,  totalSeats:250, status:'low'    },
    { id:3, time:'2:00 PM',  seatsLeft:77,  totalSeats:250, status:'high'   },
    { id:4, time:'4:00 PM',  seatsLeft:11,  totalSeats:250, status:'low'    },
    { id:5, time:'6:00 PM',  seatsLeft:88,  totalSeats:250, status:'high'   },
  ];
  selectedTiming: ShowTiming | null = null;

  // ── Calendar ──────────────────────────────────────────────────────────────
  selectedDate: Date    = new Date();
  selectedMonth: number = new Date().getMonth();
  selectedYear: number  = new Date().getFullYear();
  calendarDays: any[]   = [];
  monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  // ── Booking type ──────────────────────────────────────────────────────────
  selectedBookingType: BookingType = 'general';
  showBookingDropdown = false;  // closed by default; opens on click

  get isGeneralBooking():      boolean { return this.selectedBookingType === 'general'; }
  get isStudentGroupBooking(): boolean { return this.selectedBookingType === 'student_group'; }
  get isGeneralGroupBooking(): boolean { return this.selectedBookingType === 'general_group'; }
  get isGroupMode():           boolean { return this.isStudentGroupBooking || this.isGeneralGroupBooking; }
  get isNormalGroup():         boolean { return this.isStudentGroupBooking; }
  get isGeneralGroup():        boolean { return this.isGeneralGroupBooking; }

  selectBookingType(type: BookingType): void {
    this.selectedBookingType = type;
    this.showBookingDropdown = false;
    this.counts      = { childGeneral:0, childDivyang:0, studentGeneral:0, studentDivyang:0, adultGeneral:0, adultDivyang:0 };
    this.childRows   = []; this.studentRows = []; this.adultRows = []; this.divyangRows = [];
    this.groupInfo   = { fullName:'', schoolName:'', schoolAddress:'', leaderName:'', orgName:'', address:'', mobile:'', email:'', docType:'' };
    this.contactForm = { name:'', email:'', phone:'', idType:'', address:'' };
  }

  get groupTypeLabel(): string {
    if (this.isGeneralGroup) return 'General Group (100+)';
    if (this.isNormalGroup)  return 'Student Group (25–99)';
    return '';
  }

  // ── Visitor counts ────────────────────────────────────────────────────────
  counts: VisitorCounts = { childGeneral:0, childDivyang:0, studentGeneral:0, studentDivyang:0, adultGeneral:0, adultDivyang:0 };

  get childTotal():   number { return this.counts.childGeneral   + this.counts.childDivyang;   }
  get studentTotal(): number { return this.counts.studentGeneral + this.counts.studentDivyang; }
  get adultTotal():   number { return this.counts.adultGeneral   + this.counts.adultDivyang;   }

  childRows:   ChildRow[]   = [];
  studentRows: StudentRow[] = [];
  adultRows:   AdultRow[]   = [];
  divyangRows: DivyangRow[] = [];

  // ── Contact forms ─────────────────────────────────────────────────────────
  contactForm: ContactForm = { name:'', email:'', phone:'', idType:'', address:'' };
  groupInfo: GroupInfo     = { fullName:'', schoolName:'', schoolAddress:'', leaderName:'', orgName:'', address:'', mobile:'', email:'', docType:'' };

  // ── Payment ───────────────────────────────────────────────────────────────
  paymentMethod: PaymentMethod = 'online';
  bookingId = '';

  // ── Computed totals ───────────────────────────────────────────────────────
  getGrandTotal():   number { return this.childTotal + this.studentTotal + this.adultTotal; }
  getTotalDivyang(): number { return this.counts.childDivyang + this.counts.studentDivyang + this.counts.adultDivyang; }
  getTotalGeneral(): number { return this.counts.childGeneral + this.counts.studentGeneral + this.counts.adultGeneral; }

  getDivyangBreakdownLabel(): string {
    const p: string[] = [];
    if (this.counts.childDivyang   > 0) p.push(`${this.counts.childDivyang} (Below 5 yrs)`);
    if (this.counts.studentDivyang > 0) p.push(`${this.counts.studentDivyang} (Below 18 yrs)`);
    if (this.counts.adultDivyang   > 0) p.push(`${this.counts.adultDivyang} (Above 18 yrs)`);
    return p.length ? p.join(', ') : '0';
  }
  getDivyangCategoryLabel(cat: 'child'|'student'|'adult'): string {
    return cat === 'child' ? 'Below 5 yrs' : cat === 'student' ? 'Below 18 yrs' : 'Above 18 yrs';
  }

  get showStudentTable(): boolean { return this.studentRows.length > 0; }
  get showDivyangTable(): boolean { return this.divyangRows.length > 0; }

  // ── Pricing ───────────────────────────────────────────────────────────────
  getStudentRate(): number {
    const d2 = this.showType === '2D';
    if (this.isGeneralGroup) return d2 ? 25 : 50;
    if (this.isNormalGroup)  return d2 ? 30 : 60;
    return d2 ? 50 : 100;
  }
  getAdultRate(): number {
    const d2 = this.showType === '2D';
    if (this.isGeneralGroup) return d2 ? 25 : 50;
    if (this.isNormalGroup)  return d2 ? 30 : 60;
    return d2 ? 100 : 200;
  }
  getSubtotal(): number { return (this.studentTotal * this.getStudentRate()) + (this.adultTotal * this.getAdultRate()); }
  getStudentRateLabel(): string {
    const r = this.getStudentRate();
    return this.isGeneralGroup ? `₹${r}/ticket (General Group)` : this.isNormalGroup ? `₹${r}/ticket (Student Group)` : `₹${r} per ticket`;
  }
  getAdultRateLabel(): string {
    const r = this.getAdultRate();
    return this.isGeneralGroup ? `₹${r}/ticket (General Group)` : this.isNormalGroup ? `₹${r}/ticket (Student Group)` : `₹${r} per ticket`;
  }

  // ── Counter helpers ───────────────────────────────────────────────────────
  inc(field: keyof VisitorCounts): void { this.counts[field]++; this.clampAndSync(); }
  dec(field: keyof VisitorCounts): void { if (this.counts[field] > 0) this.counts[field]--; this.clampAndSync(); }
  onCounts(): void { this.clampAndSync(); }

  private clampAndSync(): void {
    (Object.keys(this.counts) as (keyof VisitorCounts)[]).forEach(k => {
      const v = Number(this.counts[k]);
      this.counts[k] = isNaN(v) || v < 0 ? 0 : Math.floor(v);
    });
    this.syncRows();
  }
  private syncRows(): void {
    const ct = this.childTotal, st = this.studentTotal;
    while (this.childRows.length < ct) this.childRows.push({ name:'', age:null, certNo:'', dob:'' });
    if (this.childRows.length > ct) this.childRows = this.childRows.slice(0, ct);
    if (st > 0 && !this.isGroupMode) {
      while (this.studentRows.length < st) this.studentRows.push({ name:'', age:null, idType:'', idNumber:'' });
      if (this.studentRows.length > st) this.studentRows = this.studentRows.slice(0, st);
    } else { this.studentRows = []; }
    this.adultRows = [];
    const nd: DivyangRow[] = [];
    for (let i=0; i<this.counts.childDivyang;   i++) nd.push({ name:'', age:null, category:'child'   });
    for (let i=0; i<this.counts.studentDivyang; i++) nd.push({ name:'', age:null, category:'student' });
    for (let i=0; i<this.counts.adultDivyang;   i++) nd.push({ name:'', age:null, category:'adult'   });
    nd.forEach((row,idx) => { const ex = this.divyangRows[idx]; if (ex && ex.category===row.category) nd[idx]=ex; });
    this.divyangRows = nd;
  }

  // ── Show selection ────────────────────────────────────────────────────────
  selectShowTheme(theme: ShowTheme): void {
    this.selectedShowTheme = theme; this.showType = theme.selectedType; this.showLanguage = theme.selectedLanguage;
  }
  selectTiming(timing: ShowTiming): void { this.selectedTiming = timing; }

  // ── Navigation ────────────────────────────────────────────────────────────
  goToDetails(): void { if (this.selectedTiming) this.currentStep = 2; }
  previousStep(): void { if (this.currentStep > 1) this.currentStep--; }

  // ── Booking ID Generator ──────────────────────────────────────────────────
  private generateBookingId(): string {
    // Format: PL{planetarium_code}{date}{random}
    // e.g. PLIGP-20250313-A7X2
    const plCode = this.selectedPlanetarium.name
      .split(' ')
      .map(w => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 4);

    const now = new Date();
    const datePart = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0')
    ].join('');

    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let rand = '';
    for (let i = 0; i < 6; i++) {
      rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return `${plCode}-${datePart}-${rand}`;
  }

  // ── Validation ────────────────────────────────────────────────────────────
  canProceed(): boolean {
    if (this.getGrandTotal() === 0) return false;
    if (this.isStudentGroupBooking && this.getGrandTotal() < 25)  return false;
    if (this.isGeneralGroupBooking && this.getGrandTotal() < 100) return false;
    if (this.isGroupMode) {
      if (this.isGeneralGroup) {
        if (!this.groupInfo.leaderName.trim()) return false;
        if ((this.groupInfo.mobile||'').replace(/\D/g,'').length!==10) return false;
        if (!this.groupInfo.orgName.trim()) return false;
        if (!this.groupInfo.address.trim()) return false;
      } else {
        if (!this.groupInfo.fullName.trim()) return false;
        if ((this.groupInfo.mobile||'').replace(/\D/g,'').length!==10) return false;
        if (!this.groupInfo.schoolName.trim()) return false;
        if (!this.groupInfo.schoolAddress.trim()) return false;
      }
      if (!this.groupInfo.certFile) return false;
    } else {
      if (!this.contactForm.name.trim()) return false;
      if ((this.contactForm.phone||'').replace(/\D/g,'').length!==10) return false;
      if (!this.contactForm.email.trim()) return false;
    }
    if (this.childTotal>0 && !this.childRows.every(r=>r.name.trim()&&!!r.dob)) return false;
    if (this.showStudentTable && !this.studentRows.every(r=>r.name.trim()&&r.age!=null)) return false;
    if (this.showDivyangTable && !this.divyangRows.every(r=>r.name.trim())) return false;
    return true;
  }

  getProceedBlockReason(): string {
    if (this.getGrandTotal()===0) return 'Please add at least one visitor';
    if (this.isStudentGroupBooking && this.getGrandTotal()<25)
      return `⚠️ Student Group requires minimum 25 visitors — currently ${this.getGrandTotal()} added`;
    if (this.isGeneralGroupBooking && this.getGrandTotal()<100)
      return `⚠️ General Group requires minimum 100 visitors — currently ${this.getGrandTotal()} added`;
    if (this.isGroupMode) {
      if (this.isGeneralGroup) {
        if (!this.groupInfo.leaderName.trim()) return 'Enter full name (Group Details)';
        if ((this.groupInfo.mobile||'').replace(/\D/g,'').length!==10) return 'Enter valid 10-digit mobile number';
        if (!this.groupInfo.orgName.trim()) return 'Enter organisation name';
        if (!this.groupInfo.address.trim()) return 'Enter organisation address';
      } else {
        if (!this.groupInfo.fullName.trim()) return 'Enter full name';
        if ((this.groupInfo.mobile||'').replace(/\D/g,'').length!==10) return 'Enter valid 10-digit mobile number';
        if (!this.groupInfo.schoolName.trim()) return 'Enter school / college name';
        if (!this.groupInfo.schoolAddress.trim()) return 'Enter school / college address';
      }
      if (!this.groupInfo.certFile) return 'Upload required group document';
    } else {
      if (!this.contactForm.name.trim()) return 'Enter full name in Contact Information';
      if ((this.contactForm.phone||'').replace(/\D/g,'').length!==10) return 'Enter valid 10-digit phone number';
      if (!this.contactForm.email.trim()) return 'Enter email address in Contact Information';
    }
    if (this.childTotal>0 && !this.childRows.every(r=>r.name.trim()&&!!r.dob))
      return 'Fill in all children details (Name & DOB required)';
    if (this.showStudentTable && !this.studentRows.every(r=>r.name.trim()&&r.age!=null))
      return 'Fill in all student details (Name & Age required)';
    if (this.showDivyangTable && !this.divyangRows.every(r=>r.name.trim()))
      return 'Fill in names for all Divyang visitors';
    return '';
  }

  confirmBooking(): void {
    if (!this.canProceed()) { alert(this.getProceedBlockReason()||'Please fill in all required fields.'); return; }
    this.bookingId = this.generateBookingId();
    this.currentStep = 3;
  }

  // ── File handling ─────────────────────────────────────────────────────────
  triggerFile(id: string): void { const el = document.getElementById(id) as HTMLInputElement|null; if (el) el.click(); }
  private checkFile(f: File, ev: any): boolean {
    if (f.size>5*1024*1024) { alert('Max 5 MB'); ev.target.value=''; return false; }
    if (!['application/pdf','image/jpeg','image/jpg','image/png'].includes(f.type)) { alert('PDF / JPG / PNG only'); ev.target.value=''; return false; }
    return true;
  }
  onChildFile(ev:any, r:ChildRow):     void { const f=ev.target.files?.[0]; if(f&&this.checkFile(f,ev)) r.file=f;                  ev.target.value=''; }
  onStudentFile(ev:any, r:StudentRow): void { const f=ev.target.files?.[0]; if(f&&this.checkFile(f,ev)) r.certFile=f;              ev.target.value=''; }
  onAdultFile(ev:any, r:AdultRow):     void { const f=ev.target.files?.[0]; if(f&&this.checkFile(f,ev)) r.aadharFile=f;            ev.target.value=''; }
  onDivyangFile(ev:any, r:DivyangRow): void { const f=ev.target.files?.[0]; if(f&&this.checkFile(f,ev)) r.certFile=f;              ev.target.value=''; }
  onGrpCert(ev:any):                   void { const f=ev.target.files?.[0]; if(f&&this.checkFile(f,ev)) this.groupInfo.certFile=f; ev.target.value=''; }
  onContactFile(ev:any):               void { const f=ev.target.files?.[0]; if(f&&this.checkFile(f,ev)) this.contactForm.idFile=f; ev.target.value=''; }
  onContactIdFile(ev:any):             void { this.onContactFile(ev); }
  rmFile(row:any, key:string, e:Event):  void { e.stopPropagation(); e.preventDefault(); row[key]=undefined; }
  rmGrpCert(e:Event):                    void { e.stopPropagation(); e.preventDefault(); this.groupInfo.certFile=undefined; }
  rmContactFile(e:Event):                void { e.stopPropagation(); e.preventDefault(); this.contactForm.idFile=undefined; }

  // ── Calendar ──────────────────────────────────────────────────────────────
  generateCalendar(): void {
    const first=new Date(this.selectedYear,this.selectedMonth,1);
    const last=new Date(this.selectedYear,this.selectedMonth+1,0);
    const prevLast=new Date(this.selectedYear,this.selectedMonth,0);
    const today=new Date(); today.setHours(0,0,0,0);
    this.calendarDays=[];
    for (let i=first.getDay()-1;i>=0;i--)
      this.calendarDays.push({date:prevLast.getDate()-i,isCurrentMonth:false,isToday:false,isSelected:false,isPast:true});
    for (let i=1;i<=last.getDate();i++) {
      const d=new Date(this.selectedYear,this.selectedMonth,i); d.setHours(0,0,0,0);
      this.calendarDays.push({date:i,isCurrentMonth:true,isToday:d.getTime()===today.getTime(),isSelected:d.toDateString()===this.selectedDate.toDateString(),isPast:d<today,fullDate:d});
    }
    for (let i=1;this.calendarDays.length<42;i++)
      this.calendarDays.push({date:i,isCurrentMonth:false,isToday:false,isSelected:false,isPast:false});
  }
  previousMonth(): void { if(this.selectedMonth===0){this.selectedMonth=11;this.selectedYear--;}else this.selectedMonth--; this.generateCalendar(); }
  nextMonth():     void { if(this.selectedMonth===11){this.selectedMonth=0;this.selectedYear++;}else this.selectedMonth++; this.generateCalendar(); }
  canNavigateToPreviousMonth(): boolean { const n=new Date(); return !(this.selectedYear===n.getFullYear()&&this.selectedMonth<=n.getMonth()); }
  selectDate(day:any): void { if(day.isCurrentMonth&&!day.isPast&&day.fullDate){this.selectedDate=new Date(day.fullDate);this.selectedTiming=null;this.generateCalendar();} }
  formatDate(date:Date): string { return date.toLocaleDateString('en-IN',{weekday:'short',year:'numeric',month:'short',day:'numeric'}); }
  formatShortDate(date:Date): string { return date.toLocaleDateString('en-IN',{day:'numeric',month:'short'}); }

  ngOnInit(): void {
    this.currentPlanetariumIndex = 0;
    this.selectShowTheme(this.showThemes[0]);
    this.generateCalendar();
  }
}