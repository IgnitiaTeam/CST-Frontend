import { Component, OnInit, ViewChildren, QueryList, ElementRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BookingTicketServiceService } from '../../services/booking-ticket-service.service';
import { PlanetoriumService } from '../../services/planetorium.service';

interface Planetarium { id: number; name: string; location: string; city: string; }
interface ShowTheme { id: number; name: string; description: string; duration: number; showType: '2D' | '3D'; showLanguage: 'hindi' | 'english'; no_of_seat: number; }
interface ShowTiming { id: number; time: string; }

interface VisitorCounts {
  childGeneral: number;
  childDivyang: number;
  studentGeneral: number;
  studentDivyang: number;
  adultGeneral: number;
  adultDivyang: number;
}

interface ChildRow { name: string; age: number | null; certNo: string; dob: string; file?: File; }
interface StudentRow { name: string; age: number | null; idType: string; idNumber: string; certFile?: File; }
interface DivyangRow { name: string; age: number | null; category: 'child' | 'student' | 'adult'; certFile?: File; }
interface AdultRow { name: string; mobile: string; aadharNo: string; aadharFile?: File; }

interface GroupInfo {
  fullName: string;
  orgName: string;
  leaderName: string;
  mobile: string;
  email: string;
  address: string;
  schoolName: string;
  schoolAddress: string;
  certFile?: File;
  docType: string;
}

interface ContactForm {
  name: string;
  email: string;
  phone: string;
  idType: string;
  idNumber: string;
  schoolName: string;
  address: string;
  uploadDocType: string;
  idFile?: File;
  qrImage: string,
  ticketNo: string
}

interface TicketFee {

  childFee: number;
  divyangFee: number;
  generalFee: number;
  generalGroupFee: number;
  studentFee: number;
  studentGroupFee: number;
  totalFee: number;
  minStrength: number;
}

// Booking type selected by user on the UI
//export type BookingType = 'general' | 'student_group' | 'general_group';


@Component({
  selector: 'app-booking-dashbaord',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking-dashbaord.component.html',
  styleUrls: ['./booking-dashbaord.component.css']
})
export class BookingDashbaordComponent implements OnInit {

  @ViewChildren('childFileRef') childFileRefs!: QueryList<ElementRef>;
  @ViewChildren('studentFileRef') studentFileRefs!: QueryList<ElementRef>;
  @ViewChildren('adultFileRef') adultFileRefs!: QueryList<ElementRef>;
  @ViewChildren('divyangFileRef') divyangFileRefs!: QueryList<ElementRef>;

  isProcessing = false;
  activeMenu = 'booking';
  showCalendar = false;
  showConfirmation = false;
  bookingTypes: any[] = [];
  idTypesStudent: any[] = [];
  idTypesGeneral: any[] = [];

  // ── Booking type (UI selector) ────────────────────────────────────────────
  //selectedBookingType: BookingType = 'general';
  selectedBookingType: any = null;
  showBookingDropdown = false;

  selectBookingType(type: any): void {
    this.selectedBookingType = type;
    this.showBookingDropdown = false;
    // Reset visitor counts and rows when switching type
    this.counts = { childGeneral: 0, childDivyang: 0, studentGeneral: 0, studentDivyang: 0, adultGeneral: 0, adultDivyang: 0 };
    this.childRows = []; this.studentRows = []; this.adultRows = []; this.divyangRows = [];
    this.groupInfo = { fullName: '', orgName: '', leaderName: '', mobile: '', email: '', address: '', schoolName: '', schoolAddress: '', docType: '' };
    this.contactForm = { name: '', email: '', phone: '', idType: '', idNumber: '', schoolName: '', address: '', uploadDocType: '', qrImage: '', ticketNo: '' };
    this.contactUploadEnabled = false;
  }

  // ── Booking type helpers ──────────────────────────────────────────────────
  get isGeneralBooking(): boolean { return this.selectedBookingType === 'general'; }
  get isStudentGroupBooking(): boolean { return this.selectedBookingType === 'student_group'; }
  get isGeneralGroupBooking(): boolean { return this.selectedBookingType === 'general_group'; }
  get isBookingTypeSelected(): boolean { return true; }
  get isAnyGroupBooking(): boolean { return this.isStudentGroupBooking || this.isGeneralGroupBooking; }
  selectedPlanetarium: any[] = [];
  // selectedPlanetarium: Planetarium = { id: 1, name: 'Indira Gandhi Planetarium', location: 'Lucknow, UP', city: 'Lucknow' };
  // get planetarium() { return this.selectedPlanetarium; }

  showThemes: ShowTheme[] = [];
  selectedShowTheme: ShowTheme | null = null;
  //showLanguage: 'hindi' | 'english' = 'hindi';
  //get language()      { return this.showLanguage; }
  //get selectedTheme() { return this.selectedShowTheme || this.showThemes[0]; }


  get selectedTheme(): ShowTheme | null {
    return this.selectedShowTheme;
  }

  showTimings: ShowTiming[] = [];
  selectedTiming: ShowTiming | null = null;

  selectedDate: Date = new Date();
  selectedMonth = new Date().getMonth();
  selectedYear = new Date().getFullYear();
  monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  calendarDays: any[] = [];

  contactForm: ContactForm = {
    name: '', email: '', phone: '', idType: '', idNumber: '',
    schoolName: '', address: '', uploadDocType: '', qrImage: '', ticketNo: ''
  };
  contactUploadEnabled = false;

  // ── 4-column visitor counts: General + Divyang separate ──────────────────
  counts: VisitorCounts = {
    childGeneral: 0, childDivyang: 0,
    studentGeneral: 0, studentDivyang: 0,
    adultGeneral: 0, adultDivyang: 0,
  };




  childRows: ChildRow[] = [];
  studentRows: StudentRow[] = [];
  adultRows: AdultRow[] = [];
  divyangRows: DivyangRow[] = [];



  groupInfo: GroupInfo = { fullName: '', orgName: '', leaderName: '', mobile: '', email: '', address: '', schoolName: '', schoolAddress: '', docType: '' };

  // ══════════════════════════════════════════════════════════════════════════
  //  GROUP MODE — driven by selectedBookingType (not visitor count threshold)
  //  'general'       → individual form  (isGroupMode = false)
  //  'student_group' → Normal Group     (isNormalGroup = true)
  //  'general_group' → General Group    (isGeneralGroup = true)
  // ══════════════════════════════════════════════════════════════════════════

  getGrandTotal(): number { return this.childTotal + this.studentTotal + this.adultTotal + this.counts.adultDivyang; }
  getTotalGeneral(): number { return this.counts.childGeneral + this.counts.studentGeneral + this.counts.adultGeneral + this.counts.adultDivyang; }
  getTotalDivyang(): number { return this.counts.childDivyang + this.counts.studentDivyang + this.counts.adultDivyang; }

  // isGroupMode now purely reflects the booking type selection
  get isGroupMode(): boolean { return this.isAnyGroupBooking; }
  get isNormalGroup(): boolean { return this.isStudentGroupBooking; }
  get isGeneralGroup(): boolean { return this.isGeneralGroupBooking; }

  // get groupTypeLabel(): string {
  //   if (this.isGeneralGroup) return 'General Group (100+)';
  //   if (this.isNormalGroup) return 'Student Group (25–99)';
  //   return '';
  // }

  get groupTypeLabel(): string {
    if (this.isGeneralGroup) return 'General Group (100+)';
    if (this.isNormalGroup) return 'Student Group (25–99)';
    return '';
  }

  /** e.g. "2 (Below 5 yrs), 3 (Below 18 yrs), 1 (Above 18 yrs)" */
  getDivyangBreakdownLabel(): string {
    const parts: string[] = [];
    if (this.counts.childDivyang > 0) parts.push(`${this.counts.childDivyang} (Below 5 yrs)`);
    if (this.counts.studentDivyang > 0) parts.push(`${this.counts.studentDivyang} (Below 18 yrs)`);
    if (this.counts.adultDivyang > 0) parts.push(`${this.counts.adultDivyang} (Above 18 yrs)`);
    return parts.length ? parts.join(', ') : '0';
  }

  getDivyangCategoryLabel(cat: 'child' | 'student' | 'adult'): string {
    if (cat === 'child') return 'Below 5 yrs';
    if (cat === 'student') return 'Below 18 yrs';
    return 'Above 18 yrs';
  }

  // ── Detail panel visibility ───────────────────────────────────────────────
  get showStudentTable(): boolean { return this.studentRows.length > 0; }
  get showAdultTable(): boolean { return this.adultRows.length > 0; }
  get showDivyangTable(): boolean { return this.divyangRows.length > 0; }


  // ── Per-category totals (General + Divyang) ───────────────────────────────
  get childTotal(): number { return this.counts.childGeneral }
  get studentTotal(): number { return this.counts.studentGeneral }
  //get studentTotalDivyang(): number { return this.counts.studentDivyang; }
  get adultTotal(): number { return this.counts.adultGeneral }
  get divyangTotal(): number { return this.counts.adultDivyang }
  //get adultTotalDivyang(): number { return  this.counts.adultDivyang; }

  // ── Fee structure ─────────────────────────────────────────────────────────
  getStudentRate(): number {
    return this.responseData?.studentFee ?? 0;
  }
  ///146
  getAdultRate(): number {
    return this.responseData?.generalFee ?? 0;
  }

  getDivyangRate(): number {
    return this.responseData?.divyangFee ?? 0;
  }

  ///for fee calculation 

  //get childTotal_new(): number { return this.counts.childGeneral + this.counts.childDivyang; }
  get studentTotal_new(): number { return this.counts.studentGeneral; }
  get studentTotalDivyang_new(): number { return this.counts.studentDivyang; }
  get adultTotal_new(): number { return this.counts.adultGeneral; }
  get adultTotalDivyang_new(): number { return this.counts.adultDivyang; }


  getSubtotal(): number {
    switch (this.selectedBookingType?.bookingKey) {

      case 'general':
        return (this.studentTotal_new * this.getStudentRate()) +
          (this.adultTotal_new * this.getAdultRate()) +
          (this.studentTotalDivyang_new * this.getDivyangRate()) +
          (this.adultTotalDivyang_new * this.getDivyangRate());

      case 'general_group':
        return (this.studentTotal_new * this.getStudentRate()) +
          ((this.adultTotal_new + this.adultTotalDivyang_new) * this.getAdultRate()) +
          (this.studentTotalDivyang_new * this.getDivyangRate());

      case 'student_group':
      case 'student_group100':
        return ((this.studentTotal_new + this.studentTotalDivyang_new) * this.getStudentRate()) +
          (this.adultTotal_new * this.getAdultRate()) +
          (this.adultTotalDivyang_new * this.getDivyangRate());

      default:
        return 0; // ✅ ensures no error
    }
  }

  getStudentRateLabel(): string {
    const r = this.getStudentRate();
    if (this.isGeneralGroup) return `₹${r}/ticket (General Group)`;
    if (this.isNormalGroup) return `₹${r}/ticket (Student Group)`;
    return `₹${r}/ticket`;
  }

  getAdultRateLabel(): string {
    const r = this.getAdultRate();
    if (this.isGeneralGroup) return `₹${r}/ticket (General Group)`;
    if (this.isNormalGroup) return `₹${r}/ticket (Student Group)`;
    return `₹${r}/ticket`;
  }

  // ── Counter controls ──────────────────────────────────────────────────────
  inc(field: keyof VisitorCounts): void { this.counts[field]++; this.clampAndSync(); }
  dec(field: keyof VisitorCounts): void { if (this.counts[field] > 0) this.counts[field]--; this.clampAndSync(); }
  onCounts(): void { this.clampAndSync(); }

  private clampAndSync(): void {
    (Object.keys(this.counts) as (keyof VisitorCounts)[]).forEach(k => {
      const v = Number(this.counts[k]);
      this.counts[k] = isNaN(v) || v < 0 ? 0 : Math.floor(v);
    });


    // Enforce minimums: Student Group ≥ 25 students, General Group ≥ 100 adults
    if (this.selectedBookingType?.bookingKey === 'student_group' && this.counts.studentGeneral < 25) {
      this.counts.studentGeneral = this.responseData?.minStrength ?? 0;
    }
    if (this.selectedBookingType?.bookingKey === 'general_group' && this.counts.adultGeneral < 100) {
      this.counts.adultGeneral = this.responseData?.minStrength ?? 0;
    }
    // this.counts.childGeneral = this.childTotal;
    // if(this.selectedBookingType?.bookingKey === 'general')
    // this.counts.studentGeneral = this.studentTotal;
    //  this.counts.adultGeneral = this.adultTotal;
    //   this.counts.adultDivyang = this.divyangTotal;
    this.syncDetailRows();
  }

  private syncDetailRows(): void {
    const ct = this.childTotal;
    const st = this.studentTotal;
    const at = this.adultTotal;

    // Children — always individual rows
    while (this.childRows.length < ct)
      this.childRows.push({ name: '', age: null, certNo: '', dob: '' });
    if (this.childRows.length > ct)
      this.childRows = this.childRows.slice(0, ct);

    // Students — individual rows only when NOT in group mode
    if (st > 0 && this.selectedBookingType?.bookingKey === 'general') {
      while (this.studentRows.length < st)
        this.studentRows.push({ name: '', age: null, idType: '', idNumber: '' });
      if (this.studentRows.length > st)
        this.studentRows = this.studentRows.slice(0, st);
    } else {
      this.studentRows = [];
    }

    // Adults — no detail rows needed
    this.adultRows = [];

    // Divyang — always individual rows
    const newDivyang: DivyangRow[] = [];
    for (let i = 0; i < this.counts.childDivyang; i++) newDivyang.push({ name: '', age: null, category: 'child' });
    for (let i = 0; i < this.counts.studentDivyang; i++) newDivyang.push({ name: '', age: null, category: 'student' });
    for (let i = 0; i < this.counts.adultDivyang; i++) newDivyang.push({ name: '', age: null, category: 'adult' });
    newDivyang.forEach((row, idx) => {
      const existing = this.divyangRows[idx];
      if (existing && existing.category === row.category) newDivyang[idx] = existing;
    });
    this.divyangRows = newDivyang;
  }

  // ── File handlers ─────────────────────────────────────────────────────────
  onChildFile(event: any, row: ChildRow): void {
    const f: File = event.target.files?.[0];
    if (f && this.validateFile(f, event)) row.file = f;
    event.target.value = '';
  }


  rmChildFile(row: ChildRow, e: Event): void { e.stopPropagation(); e.preventDefault(); row.file = undefined; }

  onStudentFile(event: any, row: StudentRow): void {
    const f: File = event.target.files?.[0];
    if (f && this.validateFile(f, event)) row.certFile = f;
    event.target.value = '';
  }
  rmStudentFile(row: StudentRow, e: Event): void { e.stopPropagation(); e.preventDefault(); row.certFile = undefined; }

  onAdultFile(event: any, row: AdultRow): void {
    const f: File = event.target.files?.[0];
    if (f && this.validateFile(f, event)) row.aadharFile = f;
    event.target.value = '';
  }
  rmAdultFile(row: AdultRow, e: Event): void { e.stopPropagation(); e.preventDefault(); row.aadharFile = undefined; }

  onDivyangFile(event: any, row: DivyangRow): void {
    const f: File = event.target.files?.[0];
    if (f && this.validateFile(f, event)) row.certFile = f;
    event.target.value = '';
  }
  rmDivyang(row: DivyangRow, e: Event): void { e.stopPropagation(); e.preventDefault(); row.certFile = undefined; }

  onGrpCert(event: any): void {
    const f: File = event.target.files?.[0];
    if (f && this.validateFile(f, event)) this.groupInfo.certFile = f;
    event.target.value = '';
  }
  rmGrpCert(e: Event): void { e.stopPropagation(); e.preventDefault(); this.groupInfo.certFile = undefined; }

  onContactFile(event: any): void {
    const f: File = event.target.files?.[0];
    if (f && this.validateFile(f, event)) this.contactForm.idFile = f;
    event.target.value = '';
  }
  rmContactFile(e: Event): void { e.stopPropagation(); e.preventDefault(); this.contactForm.idFile = undefined; }

  private validateFile(file: File, event: any): boolean {
    if (file.size > 5 * 1024 * 1024) { alert('Max file size is 5 MB'); event.target.value = ''; return false; }
    if (!['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      alert('Upload PDF, JPG or PNG only'); event.target.value = ''; return false;
    }
    return true;
  }
 

isValidMobile(mobile: string): boolean {
  return /^[0-9]{10}$/.test((mobile || '').trim());
}

isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((email || '').trim());
}

  // ── Validation ────────────────────────────────────────────────────────────
  canProceed(): boolean {
    const bookingKey = this.selectedBookingType?.bookingKey;
    const min = this.responseData?.minStrength ?? 0;
    // 1. Date & timing
    if (!this.selectedDate || !this.selectedTiming) return false;
    // 3. At least one visitor
    if (this.getGrandTotal() === 0) return false;
    // 3a. Minimum visitor checks per booking type
    if (this.isStudentGroupBooking && this.getGrandTotal() < 25) return false;
    if (this.isGeneralGroupBooking && this.getGrandTotal() < 100) return false;
    // 4. Payment method (always 'cash' by default, kept for safety)
    if (!this.paymentMethod) return false;

    // 4. Contact / group info validation
    if (this.selectedBookingType?.bookingKey !== 'general') {
      if (this.selectedBookingType?.bookingKey === 'general_group') {
        //const mob = (this.groupInfo.mobile || '').replace(/\D/g, '');
        if (!this.groupInfo.leaderName.trim()) return false;
      if (!this.isValidEmail(this.groupInfo.email)) return false;
      if (!this.isValidMobile(this.groupInfo.mobile)) return false;
        //if (!this.groupInfo.email.trim()) return false;
       // if (mob.length !== 10) return false;
        if (!this.groupInfo.orgName.trim()) return false;
        if (!this.groupInfo.address.trim()) return false;
      } else {
        //const mob = (this.groupInfo.mobile || '').replace(/\D/g, '');
        if (!this.groupInfo.fullName.trim()) return false;
            if (!this.isValidEmail(this.groupInfo.email)) return false;
           if (!this.isValidMobile(this.groupInfo.mobile)) return false;
        //if (!this.groupInfo.email.trim()) return false;
       // if (mob.length !== 10) return false;
        if (!this.groupInfo.schoolName.trim()) return false;
        if (!this.groupInfo.schoolAddress.trim()) return false;
      }
      if (!this.groupInfo.certFile) return false;
    } else {
      // General booking: only Name + Phone are required; Email is optional
      const phone = (this.contactForm.phone || '').replace(/\D/g, '');
      if (!this.contactForm.name.trim()) return false;
    if (!this.isValidEmail(this.contactForm.email)) return false;
    if (!this.isValidMobile(this.contactForm.phone)) return false;
     // if (!this.contactForm.email.trim()) return false;
     // if (phone.length !== 10) return false;
      if (!this.contactForm.address.trim()) return false;
      if (!this.adultTotal) return false;
    }
    
    // 4. Dynamic minStrength validation (FIXED ✅)
    if (bookingKey === 'general_group' && this.adultTotal < min) return false;

    if (
      (bookingKey === 'student_group' || bookingKey === 'student_group100') &&
      this.studentTotal < min
    ) return false;

    
    if (this.childTotal > 0) {
      if (!this.childRows.every(r => r.name.trim() && !!r.dob)) return false;

       if (!this.childRows.every(r => r.age != null && r.age <= 5)) return false;
    }

 


    // 6. Student rows — name+age always required; idType+idNumber only in group mode
    if (this.showStudentTable) {
      if (this.isGroupMode) {
        if (!this.studentRows.every(r => r.name.trim() && r.age != null && !!r.idType && r.idNumber.trim())) return false;
      } else {
        if (!this.studentRows.every(r => r.name.trim() && r.age != null)) return false;
      }
    }

    // 8. Divyang rows
    if (this.showDivyangTable) {
      if (!this.divyangRows.every(r => r.name.trim())) return false;
    }


    return true;
  }

  // Returns a human-readable reason why booking cannot proceed (empty = can proceed)
  getProceedBlockReason(): string {

    const bookingKey = this.selectedBookingType?.bookingKey;
    const min = this.responseData?.minStrength ?? 0;

    if (!this.selectedDate) return 'Please select a date';
    if (!this.selectedTiming) return 'Please select a show time';
    if (this.getGrandTotal() === 0) return 'Please add at least one visitor';
    if (this.isStudentGroupBooking && this.getGrandTotal() < 25)
      return `⚠️ Student Group requires minimum 25 visitors — currently ${this.getGrandTotal()} added`;
    if (this.isGeneralGroupBooking && this.getGrandTotal() < 100)
      return `⚠️ General Group requires minimum 100 visitors — currently ${this.getGrandTotal()} added`;
    if (this.selectedBookingType?.bookingKey !== 'general') {
      if (this.selectedBookingType?.bookingKey === 'general_group') {
        if (!this.groupInfo.leaderName.trim()) return 'Enter full name (Group Details)';
        if (!this.isValidEmail(this.groupInfo.email)) return 'Enter valid email address';
      if (!this.isValidMobile(this.groupInfo.mobile)) return 'Enter valid 10-digit mobile number (digits only)';
       // if (!this.groupInfo.email.trim()) return 'Enter Email (Group Details)';
       // if ((this.groupInfo.mobile || '').replace(/\D/g, '').length !== 10) return 'Enter valid 10-digit mobile number';
        if (!this.groupInfo.orgName.trim()) return 'Enter organisation name';
        if (!this.groupInfo.address.trim()) return 'Enter organisation address';
      } else {
        if (!this.groupInfo.fullName.trim()) return 'Enter full name';
             if (!this.isValidEmail(this.groupInfo.email)) return 'Enter valid email address';
      if (!this.isValidMobile(this.groupInfo.mobile)) return 'Enter valid 10-digit mobile number (digits only)';
     //   if (!this.groupInfo.email.trim()) return 'Enter Your Email ';
      //  if ((this.groupInfo.mobile || '').replace(/\D/g, '').length !== 10) return 'Enter valid 10-digit mobile number';
        if (!this.groupInfo.schoolName.trim()) return 'Enter school / college name';
        if (!this.groupInfo.schoolAddress.trim()) return 'Enter school / college address';
      }
      if (!this.groupInfo.certFile) return 'Upload required group document';
    } else {
      // General booking: Name + Phone only
      if (!this.contactForm.name.trim()) return 'Enter full name in Contact Information';
        if (!this.isValidEmail(this.contactForm.email)) return 'Enter valid email address';
    if (!this.isValidMobile(this.contactForm.phone)) return 'Enter valid 10-digit phone number (digits only)';
  //    if (!this.contactForm.email.trim()) return 'Enter Your Email in Contact Information';
  //    if ((this.contactForm.phone || '').replace(/\D/g, '').length !== 10) return 'Enter valid 10-digit phone number';
      if (!this.contactForm.address.trim()) return 'Enter Your address  in Contact Information';
      if (!this.adultTotal) return 'Only child cannot book tickets. Please add an adult or another category.';
    }

   
    // 4. Dynamic minStrength validation (FIXED ✅)
    if (bookingKey === 'general_group' && this.adultTotal < min) return 'Group Strength Is Not Qualified !!';

    if (
      (bookingKey === 'student_group' || bookingKey === 'student_group100') &&
      this.studentTotal < min
    ) return 'Student Group Strength Is Not Qualified !!';

     if (this.childTotal > 0) {
      if (!this.childRows.every(r => r.name.trim() && !!r.dob)) {
    return 'Fill in all children details (Name & DOB required)';
     }

  // ✅ NEW MESSAGE
     if (!this.childRows.every(r => r.age != null && r.age <= 5)) {
    return 'Child age must not be greater than 5 years';
    }
     }
    if (this.showStudentTable) {
      if (this.isGroupMode && !this.studentRows.every(r => r.name.trim() && r.age != null && !!r.idType && r.idNumber.trim())) return 'Fill in all student details';
      if (!this.isGroupMode && !this.studentRows.every(r => r.name.trim() && r.age != null)) return 'Fill in all student details (Name & Age required)';
    }
    if (this.showDivyangTable && !this.divyangRows.every(r => r.name.trim())) return 'Fill in names for all Divyang visitors';
    return '';
  }

  // ── Confirm & reset ───────────────────────────────────────────────────────
  paymentMethod: 'cash' | 'online' = 'cash';
  bookingId = '';

  // confirmBooking(): void {

  //   const confirmPay = confirm('Are you sure to proceed for payment?');
  //   if (!confirmPay) return;
  //     if (this.isProcessing) return; // extra safety

  //      this.isProcessing = true; // 🔥 disable button immediately

  //   if (!this.canProceed()) {
  //     const reason = this.getProceedBlockReason();
  //     alert(reason ? `Cannot proceed: ${reason}` : 'Please complete all required fields.');
  //     return;
  //   }
  //   this.OnSaveBookingData();
  //   // = 'BK' + Date.now().toString().slice(-8);
  //   // this.showConfirmation = true;
  //   setTimeout(() => document.querySelector('.confirmation-screen')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  // }

  confirmBooking(): void {

  if (this.isProcessing) return;

  if (!this.canProceed()) {
    const reason = this.getProceedBlockReason();
    alert(reason ? `Cannot proceed: ${reason}` : 'Please complete all required fields.');
    return;
  }

  const confirmPay = confirm('Are you sure to proceed for payment?');
  if (!confirmPay) return;

  this.isProcessing = true; // ✅ Start loader AFTER validation

  this.OnSaveBookingData();
}

  resetBooking(): void {
    window.location.reload();
    this.showConfirmation = false;
    this.selectedDate = new Date();
    this.selectedTiming = null;
    this.selectedBookingType = 'general';
    this.counts = { childGeneral: 0, childDivyang: 0, studentGeneral: 0, studentDivyang: 0, adultGeneral: 0, adultDivyang: 0 };
    this.childRows = []; this.studentRows = []; this.adultRows = []; this.divyangRows = [];
    this.contactForm = { name: '', email: '', phone: '', idType: '', idNumber: '', schoolName: '', address: '', uploadDocType: '', qrImage: '', ticketNo: '' };
    this.groupInfo = { fullName: '', orgName: '', leaderName: '', mobile: '', email: '', address: '', schoolName: '', schoolAddress: '', docType: '' };
    this.paymentMethod = 'cash';
    this.contactUploadEnabled = false;
  }

  downloadTicket(): void { alert('Downloading ticket ' + this.bookingId); }
  resendEmail(): void { alert('E-ticket resent to ' + (this.isGroupMode ? this.groupInfo.email : this.contactForm.email)); }

  onTimingChange(): void {
    //this.loadShowTime();
    this.loadShowTimings();
    console.log('Selected timing:', this.selectedTiming);
    //  this.autoFetchShow();
  }

  // Simulate auto-fetching show name when date + time is selected
  // autoFetchShow(): void {
  //   if (!this.selectedDate || !this.selectedTiming) return;
  //   // Map timing to a show (rotate through themes based on time slot)
  //   const idx = (this.selectedTiming.id - 1) % this.showThemes.length;
  //   this.selectedShowTheme = this.showThemes[idx];
  // }

  navigateToBooking(): void { this.activeMenu = 'booking'; }
  navigateToReports(): void { this.activeMenu = 'reports'; alert('Reports feature coming soon!'); }
  navigateToSettings(): void { this.activeMenu = 'settings'; alert('Settings feature coming soon!'); }

  // ── Calendar ──────────────────────────────────────────────────────────────
  constructor(private router: Router,
    private planetoriumService: PlanetoriumService,
    private bookingService: BookingTicketServiceService,
    private ngZone: NgZone) { }
  responseData!: TicketFee;

  ngOnInit(): void {
    this.loadPlanetariums();
    this.loadShowTime();
    this.generateCalendar();
    this.loadIdTypesAdult();
    this.loadIdTypesStudent();
    this.loadBookingTypes();

    this.selectedShowTheme = this.showThemes[0];

    //this.loadIdTypes();
    //this.selectedShowTheme = this.showThemes[0];
  }

  onTimingAndGroupChange(): void {
    this.loadShowTimings();
    console.log('Selected timing:', this.selectedTiming);
    //  this.autoFetchShow();
  }

  // ✅ Calculate Fee API Call
  calculateFee() {

    console.log(this.selectedTheme?.id + "calculateFee" + this.selectedBookingType?.id);
    if (!this.selectedTheme?.id || !this.selectedBookingType?.id) return;
    // 🔥 Debug
    console.log("Theme ID:", this.selectedTheme?.id);
    console.log("Booking Type:", this.selectedBookingType);
    const payload = {
      p1: this.selectedTheme?.id,   // theme id
      p2: this.selectedBookingType?.id,  // ⚠️ change to .code if required
      p3: 1,   // use non-zero for testing
      p4: 1,
      p5: 1,
      p6: 1,
      p7: 1,
      p8: 1
    };
    console.log("Payload:", payload);
    this.bookingService.calculateFee(payload).subscribe({
      next: (res) => {
        console.log('Response:', res);
        this.responseData = res;
        // ✅ Manual mapping one by one
        this.responseData = {
          childFee: res.childFee ?? 0,
          divyangFee: res.divyangFee ?? 0,
          generalFee: res.generalFee ?? 0,
          generalGroupFee: res.generalGroupFee ?? 0,
          studentFee: res.studentFee ?? 0,
          studentGroupFee: res.studentGroupFee ?? 0,
          totalFee: res.totalFee ?? 0,
          minStrength: res.minStrength ?? 0
        };

        console.log('Mapped Response:', this.responseData);
      },
      error: (err) => {
        console.error('Error:', err);
      }
    });
  }


  loadBookingTypes() {
    this.bookingService.getBookingTypes().subscribe((data: any) => {
      console.log("Booking Types API Response:", data);  // print full data
      this.bookingTypes = data;
      if (this.bookingTypes.length > 0) {
        this.selectedBookingType = this.bookingTypes[0];

      }

    });
  }

  loadIdTypesAdult() {
    const type = 'General';
    this.bookingService.getIdTypes(type).subscribe({
      next: (res) => {
        this.idTypesGeneral = res;
      },
      error: (err) => {
        console.error('Error loading ID types', err);
      }
    });
  }

  loadIdTypesStudent() {
    const type = 'Student';
    this.bookingService.getIdTypes(type).subscribe({
      next: (res) => {
        this.idTypesStudent = res;
      },
      error: (err) => {
        console.error('Error loading ID types', err);
      }
    });
  }

  //show time Api 
  // loadShowTime() {
  //   this.bookingService.getShowTime().subscribe({
  //     next: (data) => {
  //       this.showTimings = data.map(item => ({
  //         id: item.id,
  //         time: item.showTime
  //       }));
  //       console.log(data);
  //     },
  //     error: (err) => console.error('Error loading planetoriums', err)
  //   });
  // }

  //   onDateSelect(date: Date) {
  //   this.selectedDate = date;

  //   // ✅ reload show times based on new date
  //   this.loadShowTime();

  //   // optional
  //   this.selectedTiming = null;
  // }
  loadShowTime(): void {

    if (!this.selectedDate) return;

    const year = this.selectedDate.getFullYear();
    const month = String(this.selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(this.selectedDate.getDate()).padStart(2, '0');

    const formattedDate = `${year}-${month}-${day}`;

    console.log("Fetching show times for:", formattedDate);

    this.bookingService.getShowTime(formattedDate).subscribe({
      next: (data: any[]) => {

        if (!data || data.length === 0) {
          this.showTimings = [];
          console.warn("No show timings available");
          return;
        }

        const now = new Date();

        // ✅ Check if selected date is today
        const isToday =
          this.selectedDate.getDate() === now.getDate() &&
          this.selectedDate.getMonth() === now.getMonth() &&
          this.selectedDate.getFullYear() === now.getFullYear();

        this.showTimings = data
          .filter(item => {
            // ✅ If not today → allow all
            if (!isToday) return true;

            // ✅ If today → filter past times
            const showTime = this.convertToDateTime(item.showTime);
            return showTime > now;
          })
          .map(item => ({
            id: item.id,
            time: item.showTime
          }));

        console.log("Filtered Show Timings:", this.showTimings);
      },

      error: (err) => {
        console.error('Error loading show times', err);
        this.showTimings = [];
      }
    });
  }


  convertToDateTime(timeStr: string): Date {
    const now = new Date();

    const [time, modifier] = timeStr.split(' ');
    let [hours, minutes] = time.split(':').map(Number);

    if (modifier.toLowerCase() === 'pm' && hours !== 12) {
      hours += 12;
    }
    if (modifier.toLowerCase() === 'am' && hours === 12) {
      hours = 0;
    }

    const date = new Date(now);
    date.setHours(hours, minutes, 0, 0);

    return date;
  }
  // [[[[[[[[[[[[[[[[[[[[[[[Show Accordning Data And Time]]]]]]]]]]]]]]]]]]]]]]]
  loadShowTimings(): void {
    console.log(this.selectedDate + "loadShowTimings" + this.selectedTiming);
    if (!this.selectedDate || !this.selectedTiming) return;

    const year = this.selectedDate.getFullYear();
    const month = String(this.selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(this.selectedDate.getDate()).padStart(2, '0');

    const formattedDate = `${year}-${month}-${day}`;
    console.log(formattedDate); // "2026-02-21"


    const timeId = this.selectedTiming.id
    console.log(this.selectedDate + "--this selected date--" + formattedDate + "--this is formated data --" + timeId);
    this.bookingService
      .getShowDetailWithDateAndTime(formattedDate, timeId)
      .subscribe({
        next: (data: any[]) => {
          // this.showThemes = data;
          this.showThemes = data.map(item => ({
            id: item.showTimeId,            // or item.id if backend has it
            name: item.showName,
            description: item.description,
            duration: item.durationMinutes,
            showType: item.showType,
            showLanguage: item.showLanguage,
            no_of_seat: item.remainseat
          }));

          // 🔥 Auto select first show dynamically
          if (this.showThemes.length > 0) {
            this.selectedShowTheme = this.showThemes[0];
            console.log("calculateFee selectedTheme:" + this.selectedTheme?.id);
            // if (this.selectedTheme?.id) {
            this.calculateFee();
            console.log("calculateFee Response:");
            // }
          } else {
            this.selectedShowTheme = null;
          }
        },
        error: (err) => console.error(err)
      });
  }


  generateCalendar(): void {
    const first = new Date(this.selectedYear, this.selectedMonth, 1);
    const last = new Date(this.selectedYear, this.selectedMonth + 1, 0);
    const prevEnd = new Date(this.selectedYear, this.selectedMonth, 0);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    this.calendarDays = [];

    for (let i = first.getDay() - 1; i >= 0; i--) {
      const d = new Date(this.selectedYear, this.selectedMonth - 1, prevEnd.getDate() - i); d.setHours(0, 0, 0, 0);
      this.calendarDays.push({ date: prevEnd.getDate() - i, isCurrentMonth: false, isToday: false, isSelected: false, isPast: d < today, fullDate: d });
    }
    for (let i = 1; i <= last.getDate(); i++) {
      const d = new Date(this.selectedYear, this.selectedMonth, i); d.setHours(0, 0, 0, 0);
      const sel = this.selectedDate ? d.getTime() === new Date(this.selectedDate.getFullYear(), this.selectedDate.getMonth(), this.selectedDate.getDate()).getTime() : false;
      this.calendarDays.push({ date: i, isCurrentMonth: true, isToday: d.getTime() === today.getTime(), isSelected: sel, isPast: d < today, fullDate: d });
    }
    for (let i = 1; i <= 42 - this.calendarDays.length; i++) {
      const d = new Date(this.selectedYear, this.selectedMonth + 1, i); d.setHours(0, 0, 0, 0);
      this.calendarDays.push({ date: i, isCurrentMonth: false, isToday: false, isSelected: false, isPast: false, fullDate: d });
    }
  }

  previousMonth(): void { if (this.selectedMonth === 0) { this.selectedMonth = 11; this.selectedYear--; } else this.selectedMonth--; this.generateCalendar(); }
  nextMonth(): void { if (this.selectedMonth === 11) { this.selectedMonth = 0; this.selectedYear++; } else this.selectedMonth++; this.generateCalendar(); }

  canNavigateToPreviousMonth(): boolean {
    const n = new Date();
    return !(this.selectedYear === n.getFullYear() && this.selectedMonth <= n.getMonth());
  }

  selectDate(day: any): void {
    if (day.isCurrentMonth && !day.isPast && day.fullDate) {
      this.selectedDate = new Date(day.fullDate);
      this.selectedTiming = null;
      this.selectedShowTheme = null;
      this.generateCalendar();
      this.showCalendar = false;
      this.loadShowTime();
      console.log(this.selectedDate + 'this.selectedDate this.selectedDate ');
    }
  }

  formatDate(d: Date | null): string {
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
  }

  getBookingTypeLabel(type: string): string {
    switch (type) {
      case 'general': return 'General';
      case 'student_group': return 'Student Group';
      case 'general_group': return 'General Group';
      default: return 'Unknown';
    }
  }

  // Usage


  // Saved Data Booking Data
  message: string = '';
  messageType: 'success' | 'error' = 'success';

OnSaveBookingData() {

  // ✅ Validation
  if (!this.selectedDate) {
    this.message = 'Please select a date!';
    this.messageType = 'error';
    this.isProcessing = false; // ✅ STOP loader
    return;
  }

  const availableSeats = this.selectedTheme?.no_of_seat ?? 0;

  if (this.getGrandTotal() > availableSeats) {
    alert(`Only ${availableSeats} seats available`);
    this.isProcessing = false; // ✅ STOP loader
    return;
  }

  let name: any = '';
  let phone: any = '';
  let email: any = '';
  let address: any = '';
  let schoolName: any = '';
  let idFile: any = null;
  let idType: any = '';

  if (this.selectedBookingType?.bookingKey === 'general') {
    name = this.contactForm?.name;
    phone = this.contactForm?.phone;
    email = this.contactForm?.email;
    address = this.contactForm?.address;
    idFile = this.contactForm?.idFile;
    idType = this.contactForm?.uploadDocType;
  }

  if (this.selectedBookingType?.bookingKey === 'general_group') {
    name = this.groupInfo?.leaderName;
    phone = this.groupInfo?.mobile;
    email = this.groupInfo?.email;
    schoolName = this.groupInfo?.orgName;
    address = this.groupInfo?.address;
    idFile = this.groupInfo?.certFile;
    idType = this.groupInfo?.docType;
  }

  if (
    this.selectedBookingType?.bookingKey === 'student_group' ||
    this.selectedBookingType?.bookingKey === 'student_group100'
  ) {
    name = this.groupInfo?.fullName;
    phone = this.groupInfo?.mobile;
    email = this.groupInfo?.email;
    schoolName = this.groupInfo?.schoolName;
    address = this.groupInfo?.schoolAddress;
    idFile = this.groupInfo?.certFile;
    idType = this.groupInfo?.docType;
  }

  const year = this.selectedDate.getFullYear();
  const month = String(this.selectedDate.getMonth() + 1).padStart(2, '0');
  const day = String(this.selectedDate.getDate()).padStart(2, '0');

  const formattedDate = `${year}-${month}-${day}`;
  const showId = this.selectedTheme?.id;
  const timeId = this.selectedTiming?.id;

  if (!timeId) {
    this.message = 'Please select timing!';
    this.messageType = 'error';
    this.isProcessing = false; // ✅ STOP loader
    return;
  }

  const childTicket = this.childTotal;
  const studentTicket = this.studentTotal;
  const adultTicket = this.adultTotal;
  const divyangTicket = this.divyangTotal;

  const totalTickets = this.getGrandTotal() - this.childTotal;
  const totalAmount = this.getSubtotal();
  const paymentType = this.paymentMethod === 'cash' ? 'CASH' : 'ONLINE';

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

  const payload = {
    showDate: formattedDate,
    showTimeId: timeId,
    showId: showId,
    bookingType: this.selectedBookingType?.title,

    totalTickets: totalTickets,
    bookingStatus: "PENDING",
    totalAmount: totalAmount,

    fullName: name,
    mobile: phone,
    email: email,
    address: address,
    idProofDocument: idFile?.name,
    idProofType: idType,
    schoolOrOrganizationName: schoolName,

    childTicket: childTicket,
    studentTicket: studentTicket,
    adultTicket: adultTicket,
    divyangTicket: divyangTicket,

    childrenDetails: childBookingDetail,
    studentDetails: studentBookingDetail,
    divyangDetails: divyangBookingDetail,

    paymentType: paymentType
  };

  const formData = new FormData();

  formData.append(
    'ticketBookingMaster',
    new Blob([JSON.stringify(payload)], { type: 'application/json' })
  );

  if (idFile) {
    formData.append('idProofdocument', idFile);
  }

  this.childRows.forEach(p => p.file && formData.append('childrenDocs', p.file));
  this.studentRows.forEach(p => p.certFile && formData.append('studentDocs', p.certFile));
  this.divyangRows.forEach(p => p.certFile && formData.append('divyangDocs', p.certFile));

  // ✅ API CALL
  this.bookingService.saveBookingDetailnew(formData).subscribe({
    next: res => {
      console.log('Response:', res);

      this.isProcessing = false; // ✅ STOP loader

      if (res.status === 'CASH') {
        this.contactForm.qrImage = res.qrCode;
        this.contactForm.ticketNo = res.ticketNo;
        this.showConfirmation = true;
      } else if (res.status === 'ONLINE') {
        window.location.href = res.redirectUrl;
      }
    },
    error: err => {
      console.error('Save failed', err);

      this.isProcessing = false; // ✅ STOP loader

      this.message = 'Booking failed!';
      this.messageType = 'error';
    }
  });
}

  // OnSaveBookingData() {

  //   // ✅ Validation
  //   if (!this.selectedDate) {
  //     this.message = 'Please select a date!';
  //     this.messageType = 'error';
  //     return;
  //   }

  //   const availableSeats = this.selectedTheme?.no_of_seat ?? 0;

  //   if (this.getGrandTotal() > availableSeats) {
  //     alert(`Only ${availableSeats} seats available`);
  //     return;
  //   }

  //   // ✅ Declare variables OUTSIDE (FIX)
  //   let name: any = '';
  //   let phone: any = '';
  //   let email: any = '';
  //   let address: any = '';
  //   let schoolName: any = '';
  //   let idFile: any = null;
  //   let idType: any = '';

  //   // ✅ Assign based on booking type
  //   if (this.selectedBookingType?.bookingKey === 'general') {
  //     name = this.contactForm?.name;
  //     phone = this.contactForm?.phone;
  //     email = this.contactForm?.email;
  //     address = this.contactForm?.address;
  //     idFile = this.contactForm?.idFile;
  //     idType = this.contactForm?.uploadDocType;
  //   }

  //   if (this.selectedBookingType?.bookingKey === 'general_group') {
  //     name = this.groupInfo?.leaderName;
  //     phone = this.groupInfo?.mobile;
  //     email = this.groupInfo?.email;
  //     schoolName = this.groupInfo?.orgName;
  //     address = this.groupInfo?.address;
  //     idFile = this.groupInfo?.certFile;
  //     idType = this.groupInfo?.docType;
  //   }

  //   if (
  //     this.selectedBookingType?.bookingKey === 'student_group' ||
  //     this.selectedBookingType?.bookingKey === 'student_group100'
  //   ) {
  //     name = this.groupInfo?.fullName;
  //     phone = this.groupInfo?.mobile;
  //     email = this.groupInfo?.email;
  //     schoolName = this.groupInfo?.schoolName;
  //     address = this.groupInfo?.schoolAddress;
  //     idFile = this.groupInfo?.certFile;
  //     idType = this.groupInfo?.docType;
  //   }

  //   // ✅ Date + Booking Info
  //   const year = this.selectedDate.getFullYear();
  //   const month = String(this.selectedDate.getMonth() + 1).padStart(2, '0');
  //   const day = String(this.selectedDate.getDate()).padStart(2, '0');

  //   const formattedDate = `${year}-${month}-${day}`;
  //   const showId = this.selectedTheme?.id;
  //   const timeId = this.selectedTiming?.id;
  //   // const bookingId =
  //   //   'BK' +
  //   //   formattedDate.replace(/-/g, '') +
  //   //   'S' +
  //   //   (this.selectedTheme?.showType ?? '');

  //   if (!timeId) {
  //     this.message = 'Please select timing!';
  //     this.messageType = 'error';
  //     return;
  //   }

  //   // ✅ Ticket Summary
  //   const childTicket = this.childTotal;
  //   const studentTicket = this.studentTotal;
  //   const adultTicket = this.adultTotal;
  //   const divyangTicket = this.divyangTotal;

  //   const totalTickets = this.getGrandTotal() - this.childTotal;
  //   const totalAmount = this.getSubtotal();
  //   const paymentType = this.paymentMethod === 'cash' ? 'CASH' : 'ONLINE';

  //   // ✅ Child Details
  //   const childBookingDetail = this.childRows.map(p => ({
  //     fullName: p.name,
  //     age: p.age,
  //     certificateNo: p.certNo,
  //     dob: p.dob,
  //     uploaddocument: p.file?.name
  //   }));

  //   // ✅ Student Details
  //   const studentBookingDetail = this.studentRows.map(p => ({
  //     fullName: p.name,
  //     age: p.age,
  //     certificateNo: p.idNumber,
  //     idType: p.idType,
  //     uploaddocument: p.certFile?.name
  //   }));

  //   // ✅ Divyang Details
  //   const divyangBookingDetail = this.divyangRows.map(p => ({
  //     fullName: p.name,
  //     age: p.age,
  //     uploaddocument: p.certFile?.name,
  //     category: p.category
  //   }));

  //   // ✅ Payload
  //   const payload = {
  //     //ticketid: bookingId,
  //     showDate: formattedDate,
  //     // bookingReference: "REF20260220",
  //     showTimeId: timeId,
  //     showId: showId,
  //     bookingType: this.selectedBookingType?.title,

  //     totalTickets: totalTickets,
  //     bookingStatus: "PENDING",
  //     totalAmount: totalAmount,

  //     fullName: name,
  //     mobile: phone,
  //     email: email,
  //     address: address,
  //     idProofDocument: idFile?.name,
  //     idProofType: idType,
  //     schoolOrOrganizationName: schoolName,

  //     childTicket: childTicket,
  //     studentTicket: studentTicket,
  //     adultTicket: adultTicket,
  //     divyangTicket: divyangTicket,

  //     childrenDetails: childBookingDetail,
  //     studentDetails: studentBookingDetail,
  //     divyangDetails: divyangBookingDetail,

  //     paymentType: paymentType
  //   };

  //   console.log('Booking Payload:', JSON.stringify(payload, null, 2));

  //   // ✅ FormData
  //   const formData = new FormData();

  //   formData.append(
  //     'ticketBookingMaster',
  //     new Blob([JSON.stringify(payload)], { type: 'application/json' })
  //   );

  //   if (idFile) {
  //     formData.append('idProofdocument', idFile);
  //   }

  //   this.childRows.forEach(p => p.file && formData.append('childrenDocs', p.file));
  //   this.studentRows.forEach(p => p.certFile && formData.append('studentDocs', p.certFile));
  //   this.divyangRows.forEach(p => p.certFile && formData.append('divyangDocs', p.certFile));

  //   // ✅ API Call saveBookingReferenceDetail   saveBookingDetailnew
  //   this.bookingService.saveBookingDetailnew(formData).subscribe({
  //     next: res => {
  //       console.log('Response:', res);
  
  //       if (res.status === 'CASH') {
  //         this.contactForm.qrImage = res.qrCode,
  //           this.contactForm.ticketNo = res.ticketNo,
  //           // this.contactForm.ticketNo=res.bookingReference,
  //           this.showConfirmation = true;
  //       } else if (res.status === 'ONLINE') {
  //         window.location.href = res.redirectUrl;
  //       }
  //     },
  //     error: err => {
  //       console.error('Save failed', err);
  //       this.message = 'Booking failed!';
  //       this.messageType = 'error';
  //     }
  //   });
  // }

  openRazorpay(response: any) {
    console.log('Opening Razorpay:', response);

    const options: any = {
      key: 'rzp_test_SJTSnAhAFUNE01', // Your Razorpay Key
      amount: response.amount * 100,
      currency: 'INR',
      name: 'Auditorium Booking',
      description: 'Ticket Payment',
      order_id: response.orderId,


      handler: (paymentResponse: any) => {
        // Called only on successful payment
        this.ngZone.run(() => {
          const verifyPayload = {
            razorpay_payment_id: paymentResponse.razorpay_payment_id,
            razorpay_order_id: paymentResponse.razorpay_order_id,
            razorpay_signature: paymentResponse.razorpay_signature,
            bookingId: response.bookingId,
            seaseatsAllocated: response.seaseatsAllocated
          };

          console.log('Opening Razorpay verifyPayload:', verifyPayload);

          this.bookingService.verifyPaymentStaffbooking(verifyPayload).subscribe({
            next: (res) => {
              console.log("VERIFY SUCCESS", res);

              this.showConfirmation = true;
              //this.resetBookingForm();
              this.message = "Payment Successful!";
              this.messageType = "success";


            },
            error: (err) => {
              this.message = "Payment Verification Failed!";
              this.messageType = "error";
              console.log("VERIFY ERROR", err);
            }
          });
        });
      },

      prefill: {
        name: this.contactForm?.name,
        email: this.contactForm?.email,
        contact: this.contactForm?.phone
      },

      theme: {
        color: '#0d6efd'
      },

      modal: {
        ondismiss: () => {
          // Called if user closes the popup or payment fails
          this.ngZone.run(() => {
            this.message = "Payment Cancelled or Failed!";
            this.messageType = "error";
          });
        }
      }
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  }

  onDobChange(child: any) {
  if (!child.dob) return;

  const dob = new Date(child.dob);
  const today = new Date();

  let age = today.getFullYear() - dob.getFullYear();

  const monthDiff = today.getMonth() - dob.getMonth();

  // Adjust age if birthday not yet occurred this year
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }

  child.age = age;

  // Optional: restrict age max 4
  if (child.age > 5) {
    alert('Child age must be 0–5 years');
    child.age = null;
    child.dob = null;
  }
}

  loadPlanetariums() {
    this.planetoriumService.getAllActivePlanetariums().subscribe({
      next: data => {
        console.log("FULL DATA:", data);
        this.selectedPlanetarium = data;

      },
      error: err => console.error('Error loading planetariums', err)
    });
  }

}