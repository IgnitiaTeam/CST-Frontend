import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  ViewChildren
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';

import { BookingTicketServiceService } from '../../../services/booking-ticket-service.service';

interface ChildRow { name: string; age: number | null; certNo: string; dob: string; file?: File; }
interface StudentRow { name: string; age: number | null; idType: string; idNumber: string; certFile?: File; }
interface DivyangRow { name: string; age: number | null; category: 'child' | 'student' | 'adult'; certFile?: File; }

interface VisitorCounts {
  childGeneral: number;
  childDivyang: number;
  studentGeneral: number;
  studentDivyang: number;
  adultGeneral: number;
  adultDivyang: number;
}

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

  qrImage: string;
  ticketNo: string;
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

interface BookingTypeUI {
  id?: number;
  bookingKey: 'general' | 'student_group' | 'student_group100' | 'general_group';
  title: string;
  description: string;
  icon: string;
  range?: string;
  visitorRange?: string;
}

interface SelectedTheme {
  id?: number;              // showId
  name?: string;
  showType?: string;
  showLanguage?: String;
  no_of_seat?: number;
}

/** Step2 -> Wizard draft (still used) */
export interface DetailsPayload {
  selectedBookingType: BookingTypeUI | null;
  counts: VisitorCounts;
  childRows: ChildRow[];
  studentRows: StudentRow[];
  divyangRows: DivyangRow[];
  groupInfo: GroupInfo;
  contactForm: ContactForm;
  responseData: TicketFee;
  subtotal: number;
  grandTotal: number;
}

@Component({
  selector: 'app-booking-step2',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking-step2.component.html',
  styleUrl: './booking-step2.component.css'
})
export class BookingStep2Component implements OnInit, OnDestroy {
  @Input() selectedDate: Date = new Date();
  @Input() selectedTiming: any = null; // from step1: contains id, time, seatsLeft, ...
  @Input() selectedTheme: SelectedTheme | null = null; // from step1: id = showId
  @Input() selectedPlanetarium: any = null;

  @Output() back = new EventEmitter<void>();

  /** existing draft events - keep */
  @Input() initialPayload: any = null;
  @Output() draftChange = new EventEmitter<any>();

  /**
   * ✅ NEW: emit when Step2 data has been saved to API
   * parent (wizard) will move to step3 based on this
   */
  @Output() saved = new EventEmitter<{ bookingReference: string }>();

  /**
   * old flow (Step2 -> Step3 payload) kept for now, but button will no longer call it.
   * you can remove later when wizard is updated.
   */
  @Output() proceedToPayment = new EventEmitter<DetailsPayload>();

  @ViewChildren('childFileRef') childFileRefs!: QueryList<ElementRef<HTMLInputElement>>;
  @ViewChildren('studentFileRef') studentFileRefs!: QueryList<ElementRef<HTMLInputElement>>;
  @ViewChildren('divyangFileRef') divyangFileRefs!: QueryList<ElementRef<HTMLInputElement>>;

  // dropdown + lists
  showBookingDropdown = false;
  bookingTypes: BookingTypeUI[] = [];
  selectedBookingType: BookingTypeUI | null = null;

  idTypesStudent: any[] = [];
  idTypesGeneral: any[] = [];

  // fees
  responseData: TicketFee = {
    childFee: 0,
    divyangFee: 0,
    generalFee: 0,
    generalGroupFee: 0,
    studentFee: 0,
    studentGroupFee: 0,
    totalFee: 0,
    minStrength: 0
  };
  feeLoading = false;

  // ✅ NEW: saving state for API
  isSaving = false;

  // forms
  groupInfo: GroupInfo = {
    fullName: '',
    orgName: '',
    leaderName: '',
    mobile: '',
    email: '',
    address: '',
    schoolName: '',
    schoolAddress: '',
    docType: ''
  };

  contactForm: ContactForm = {
    name: '',
    email: '',
    phone: '',
    idType: '',
    idNumber: '',
    schoolName: '',
    address: '',
    uploadDocType: '',
    qrImage: '',
    ticketNo: ''
  };

  // counts
  counts: VisitorCounts = {
    childGeneral: 0,
    childDivyang: 0,
    studentGeneral: 0,
    studentDivyang: 0,
    adultGeneral: 0,
    adultDivyang: 0
  };

  // detail rows
  childRows: ChildRow[] = [];
  studentRows: StudentRow[] = [];
  divyangRows: DivyangRow[] = [];

  private pendingInitialPayload: DetailsPayload | null = null;

  constructor(private bookingService: BookingTicketServiceService) {}

  ngOnInit(): void {
    this.loadIdTypesGeneral();
    this.loadIdTypesStudent();
    this.loadBookingTypes();
  }

  ngOnDestroy(): void {
    // when component is destroyed by ngSwitch => save draft
    this.emitDraft();
  }

  // ── booking type helpers ────────────────────────────────────────────────
  get isStudentGroupBooking(): boolean {
    const k = this.selectedBookingType?.bookingKey;
    return k === 'student_group' || k === 'student_group100';
  }
  get isGeneralGroupBooking(): boolean {
    return this.selectedBookingType?.bookingKey === 'general_group';
  }
  get isGroupMode(): boolean {
    return this.isStudentGroupBooking || this.isGeneralGroupBooking;
  }
  get isGeneralGroup(): boolean {
    return this.isGeneralGroupBooking;
  }

  // ── totals ───────────────────────────────────────────────────────────────
  get childTotal(): number { return this.counts.childGeneral; }
  get studentTotal(): number { return this.counts.studentGeneral; }
  get adultTotal(): number { return this.counts.adultGeneral; }
  get divyangTotal(): number { return this.counts.adultDivyang; }

  getGrandTotal(): number {
    return this.childTotal + this.studentTotal + this.adultTotal + this.counts.adultDivyang;
  }
  getTotalGeneral(): number {
    return this.counts.childGeneral + this.counts.studentGeneral + this.counts.adultGeneral + this.counts.adultDivyang;
  }
  getTotalDivyang(): number {
    return this.counts.childDivyang + this.counts.studentDivyang + this.counts.adultDivyang;
  }

  get showStudentTable(): boolean { return this.studentRows.length > 0; }
  get showDivyangTable(): boolean { return this.divyangRows.length > 0; }

  // ── counters ─────────────────────────────────────────────────────────────
  inc(field: keyof VisitorCounts): void { this.counts[field]++; this.clampAndSync(); }
  dec(field: keyof VisitorCounts): void { if (this.counts[field] > 0) this.counts[field]--; this.clampAndSync(); }
  onCounts(): void { this.clampAndSync(); }

  private clampAndSync(): void {
    (Object.keys(this.counts) as (keyof VisitorCounts)[]).forEach(k => {
      const v = Number(this.counts[k]);
      this.counts[k] = isNaN(v) || v < 0 ? 0 : Math.floor(v);
    });

    // enforce dynamic minStrength
    const min = this.responseData?.minStrength ?? 0;
    const key = this.selectedBookingType?.bookingKey;

    if ((key === 'student_group' || key === 'student_group100') && this.counts.studentGeneral < min) {
      this.counts.studentGeneral = min;
    }
    if (key === 'general_group' && this.counts.adultGeneral < min) {
      this.counts.adultGeneral = min;
    }

    this.syncDetailRows();
  }

  private syncDetailRows(): void {
    const ct = this.childTotal;
    const st = this.studentTotal;

    while (this.childRows.length < ct) this.childRows.push({ name: '', age: null, certNo: '', dob: '' });
    if (this.childRows.length > ct) this.childRows = this.childRows.slice(0, ct);

    if (st > 0 && this.selectedBookingType?.bookingKey === 'general') {
      while (this.studentRows.length < st) this.studentRows.push({ name: '', age: null, idType: '', idNumber: '' });
      if (this.studentRows.length > st) this.studentRows = this.studentRows.slice(0, st);
    } else {
      this.studentRows = [];
    }

    const nd: DivyangRow[] = [];
    for (let i = 0; i < this.counts.childDivyang; i++) nd.push({ name: '', age: null, category: 'child' });
    for (let i = 0; i < this.counts.studentDivyang; i++) nd.push({ name: '', age: null, category: 'student' });
    for (let i = 0; i < this.counts.adultDivyang; i++) nd.push({ name: '', age: null, category: 'adult' });

    nd.forEach((row, idx) => {
      const existing = this.divyangRows[idx];
      if (existing && existing.category === row.category) nd[idx] = existing;
    });
    this.divyangRows = nd;
  }

  // ── booking type selection ───────────────────────────────────────────────
  selectBookingType(type: BookingTypeUI): void {
    this.selectedBookingType = type;
    this.showBookingDropdown = false;

    this.counts = { childGeneral: 0, childDivyang: 0, studentGeneral: 0, studentDivyang: 0, adultGeneral: 0, adultDivyang: 0 };
    this.childRows = [];
    this.studentRows = [];
    this.divyangRows = [];

    this.groupInfo = { fullName: '', orgName: '', leaderName: '', mobile: '', email: '', address: '', schoolName: '', schoolAddress: '', docType: '' };
    this.contactForm = { name: '', email: '', phone: '', idType: '', idNumber: '', schoolName: '', address: '', uploadDocType: '', qrImage: '', ticketNo: '' };
  }

  onTimingAndGroupChange(): void {
    this.calculateFee();
    this.clampAndSync();
  }

  // ── fee calc ─────────────────────────────────────────────────────────────
  calculateFee(): void {
    const showTimeId = this.selectedTiming?.id;
    const bookingTypeId = this.selectedBookingType?.id;

    if (!showTimeId || !bookingTypeId) return;

    const payload = { p1: showTimeId, p2: bookingTypeId, p3: 1, p4: 1, p5: 1, p6: 1, p7: 1, p8: 1 };

    this.feeLoading = true;

    this.bookingService.calculateFee(payload)
      .pipe(finalize(() => (this.feeLoading = false)))
      .subscribe({
        next: (res: any) => {
          this.responseData = {
            childFee: res?.childFee ?? 0,
            divyangFee: res?.divyangFee ?? 0,
            generalFee: res?.generalFee ?? 0,
            generalGroupFee: res?.generalGroupFee ?? 0,
            studentFee: res?.studentFee ?? 0,
            studentGroupFee: res?.studentGroupFee ?? 0,
            totalFee: res?.totalFee ?? 0,
            minStrength: res?.minStrength ?? 0
          };
          this.clampAndSync();
        },
        error: (err: HttpErrorResponse) => console.error('calculateFee failed', err)
      });
  }

  getStudentRate(): number { return this.responseData?.studentFee ?? 0; }
  getAdultRate(): number { return this.responseData?.generalFee ?? 0; }
  getDivyangRate(): number { return this.responseData?.divyangFee ?? 0; }

  getSubtotal(): number {
    const key = this.selectedBookingType?.bookingKey;

    const studentGeneral = this.counts.studentGeneral;
    const adultGeneral = this.counts.adultGeneral;
    const studentDivyang = this.counts.studentDivyang;
    const adultDivyang = this.counts.adultDivyang;

    switch (key) {
      case 'general':
        return (studentGeneral * this.getStudentRate()) +
               (adultGeneral * this.getAdultRate()) +
               (studentDivyang * this.getDivyangRate()) +
               (adultDivyang * this.getDivyangRate());

      case 'general_group':
        return (studentGeneral * this.getStudentRate()) +
               ((adultGeneral + adultDivyang) * this.getAdultRate()) +
               (studentDivyang * this.getDivyangRate());

      case 'student_group':
      case 'student_group100':
        return ((studentGeneral + studentDivyang) * this.getStudentRate()) +
               (adultGeneral * this.getAdultRate()) +
               (adultDivyang * this.getDivyangRate());

      default:
        return 0;
    }
  }

  // ── file handling ────────────────────────────────────────────────────────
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

  // ── validation ──────────────────────────────────────────────────────────
  canProceed(): boolean {
  const bookingKey = this.selectedBookingType?.bookingKey;
  const min = this.responseData?.minStrength ?? 0;

  if (!this.selectedDate || !this.selectedTiming) return false;
  if (!bookingKey) return false;
  if (this.getGrandTotal() === 0) return false;

  if (this.isStudentGroupBooking && this.getGrandTotal() < 25) return false;
  if (this.isGeneralGroupBooking && this.getGrandTotal() < 100) return false;

  if (bookingKey === 'general_group' && this.adultTotal < min) return false;
  if ((bookingKey === 'student_group' || bookingKey === 'student_group100') && this.studentTotal < min) return false;

  if (bookingKey !== 'general') {
    if (bookingKey === 'general_group') {
      if (!this.groupInfo.leaderName.trim()) return false;

      const digits = this.normalizeMobile(this.groupInfo.mobile);
      if (digits.length !== 10) return false;

      // email (optional)
      const email = this.normalizeEmail(this.groupInfo.email);
      if (email && !this.isValidEmail(email)) return false;

      if (!this.groupInfo.orgName.trim()) return false;
      if (!this.groupInfo.address.trim()) return false;
    } else {
      if (!this.groupInfo.fullName.trim()) return false;

      const digits = this.normalizeMobile(this.groupInfo.mobile);
      if (digits.length !== 10) return false;

      // email (optional) - IMPORTANT: validate groupInfo.email here too
      const email = this.normalizeEmail(this.groupInfo.email);
      if (email && !this.isValidEmail(email)) return false;

      if (!this.groupInfo.schoolName.trim()) return false;
      if (!this.groupInfo.schoolAddress.trim()) return false;
    }
    if (!this.groupInfo.certFile) return false;
  } else {
    if (!this.contactForm.name.trim()) return false;

    const digits = this.normalizeMobile(this.contactForm.phone);
    if (digits.length !== 10) return false;

    // email (optional)
    const email = this.normalizeEmail(this.contactForm.email);
    if (email && !this.isValidEmail(email)) return false;
  }

  if (this.childTotal > 0 && !this.childRows.every(r => r.name.trim() && !!r.dob)) return false;
  if (this.showStudentTable && !this.studentRows.every(r => r.name.trim() && r.age != null && !!r.idType && r.idNumber.trim())) return false;
  if (this.showDivyangTable && !this.divyangRows.every(r => r.name.trim())) return false;

  return true;
}

getProceedBlockReason(): string {
  const bookingKey = this.selectedBookingType?.bookingKey;
  const apiMin = this.responseData?.minStrength ?? 0;

  if (!this.selectedDate) return 'Please select a date';
  if (!this.selectedTiming) return 'Please select a show time';
  if (!bookingKey) return 'Please select booking type';
  if (this.getGrandTotal() === 0) return 'Please add at least one visitor';

  const requiredMin =
    apiMin > 0 ? apiMin : (this.isGeneralGroupBooking ? 100 : this.isStudentGroupBooking ? 25 : 0);

  if (this.isStudentGroupBooking && this.getGrandTotal() < requiredMin)
    return `⚠️ Student Group requires minimum ${requiredMin} visitors — currently ${this.getGrandTotal()} added`;

  if (this.isGeneralGroupBooking && this.getGrandTotal() < requiredMin)
    return `⚠️ General Group requires minimum ${requiredMin} visitors — currently ${this.getGrandTotal()} added`;

  if (this.childTotal > 0 && (this.getGrandTotal() - this.childTotal) === 0) {
    return 'Children tickets cannot be booked alone. Please add at least 1 adult/paid ticket.';
  }

  if (bookingKey !== 'general') {
    if (bookingKey === 'general_group') {
      if (!this.groupInfo.leaderName?.trim()) return 'Enter full name (Group Details)';

      const digits = this.normalizeMobile(this.groupInfo.mobile);
      if (digits.length !== 10) return 'Enter valid 10-digit mobile number';

      const email = this.normalizeEmail(this.groupInfo.email);
      if (email && !this.isValidEmail(email)) return 'Enter valid email address';

      if (!this.groupInfo.orgName?.trim()) return 'Enter organisation name';
      if (!this.groupInfo.address?.trim()) return 'Enter organisation address';
    } else {
      if (!this.groupInfo.fullName?.trim()) return 'Enter full name';

      const digits = this.normalizeMobile(this.groupInfo.mobile);
      if (digits.length !== 10) return 'Enter valid 10-digit mobile number';

      // FIX: validate groupInfo.email (not contactForm.email)
      const email = this.normalizeEmail(this.groupInfo.email);
      if (email && !this.isValidEmail(email)) return 'Enter valid email address';

      if (!this.groupInfo.schoolName?.trim()) return 'Enter school / college name';
      if (!this.groupInfo.schoolAddress?.trim()) return 'Enter school / college address';
    }

    if (!this.groupInfo.certFile) return 'Upload required group document';
  } else {
    if (!this.contactForm.name?.trim()) return 'Enter full name in Contact Information';

    const digits = this.normalizeMobile(this.contactForm.phone);
    if (digits.length !== 10) return 'Enter valid 10-digit phone number';

    const email = this.normalizeEmail(this.contactForm.email);
    if (email && !this.isValidEmail(email)) return 'Enter valid email address';
  }

  if (bookingKey === 'general_group' && this.adultTotal < requiredMin)
    return 'Group Strength Is Not Qualified !!';

  if ((bookingKey === 'student_group' || bookingKey === 'student_group100') && this.studentTotal < requiredMin)
    return 'Student Group Strength Is Not Qualified !!';

  if (this.childTotal > 0 && !this.childRows.every(r => r.name.trim() && !!r.dob))
    return 'Fill in all children details (Name & DOB required)';

  if (this.showStudentTable && !this.studentRows.every(r => r.name.trim() && r.age != null && !!r.idType && r.idNumber.trim()))
    return 'Fill in all student details';

  if (this.showDivyangTable && !this.divyangRows.every(r => r.name.trim()))
    return 'Fill in names for all Divyang visitors';

  return '';
}

  // ── NEW: Save booking reference (Provisional Ticket) ─────────────────────
  onSaveBookingData(): void {
    // basic guard
    if (this.isSaving) return;

    // keep your existing validations
    if (!this.canProceed()) {
      const reason = this.getProceedBlockReason();
      alert(reason ? `Cannot proceed: ${reason}` : 'Please complete all required fields.');
      return;
    }

    if (!this.selectedDate) {
      alert('Please select a date!');
      return;
    }

    // seat availability from step1 timing object
    const availableSeats = this.selectedTiming?.seatsLeft ?? 0;
    if (this.getGrandTotal() > availableSeats) {
      alert(`Only ${availableSeats} seats available`);
      return;
    }

    const bookingKey = this.selectedBookingType?.bookingKey;
    const timeId = this.selectedTiming?.id;         // showTimeId
    const showId = this.selectedTheme?.id;          // showId

    if (!timeId) {
      alert('Please select timing!');
      return;
    }
    if (!showId) {
      alert('Show not found. Please go back and select show again.');
      return;
    }
    if (!bookingKey) {
      alert('Please select booking type');
      return;
    }

    // Map contact/group fields based on booking type
    let name: any = '', phone: any = '', email: any = '',
      address: any = '', schoolName: any = '',
      idFile: any = null, idType: any = '';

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

    // Date format yyyy-MM-dd
    const year = this.selectedDate.getFullYear();
    const month = String(this.selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(this.selectedDate.getDate()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;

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
      showTimeId: showId,
      showId: timeId,

      bookingType: this.selectedBookingType?.title,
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

    this.isSaving = true;

    this.bookingService.saveBookingReferenceDetail(formData)
      .pipe(finalize(() => (this.isSaving = false)))
      .subscribe({
        next: (res: any) => {
          if (res?.status === 'success') {
            const ref = (res.bookingReference || res.ticketNo || '').trim();
            if (!ref) {
              alert('Saved, but booking reference not received from server.');
              return;
            }

            // keep draft up-to-date
            this.draftChange.emit(this.buildPayload());

            // ✅ notify parent to move to payment step
            this.saved.emit({ bookingReference: ref });
          } else {
            alert(res?.message || 'Save failed. Please try again.');
          }
        },
        error: (err: any) => {
          console.error('saveBookingReferenceDetail error', err);
          alert('Booking failed! Please try again.');
        }
      });
  }

  // ── draft helpers (existing) ──────────────────────────────────────────────
  private emitDraft(): void {
    this.draftChange.emit(this.buildPayload());
  }

  private buildPayload(): DetailsPayload {
    return {
      selectedBookingType: this.selectedBookingType,
      counts: { ...this.counts },
      childRows: this.childRows.map(r => ({ ...r })),
      studentRows: this.studentRows.map(r => ({ ...r })),
      divyangRows: this.divyangRows.map(r => ({ ...r })),
      groupInfo: { ...this.groupInfo },
      contactForm: { ...this.contactForm },
      responseData: { ...this.responseData },
      subtotal: this.getSubtotal(),
      grandTotal: this.getGrandTotal()
    };
  }

  private applyInitialPayload(p: DetailsPayload): void {
    const key = p.selectedBookingType?.bookingKey;
    if (key && this.bookingTypes?.length) {
      const match = this.bookingTypes.find(b => b.bookingKey === key);
      this.selectedBookingType = match ?? p.selectedBookingType ?? null;
    } else {
      this.selectedBookingType = p.selectedBookingType ?? this.selectedBookingType;
    }

    this.counts = { ...this.counts, ...(p.counts ?? {}) };

    this.childRows = (p.childRows ?? []).map(r => ({
      ...r,
      file: (r as any).file instanceof File ? (r as any).file : undefined
    }));

    this.studentRows = (p.studentRows ?? []).map(r => ({
      ...r,
      certFile: (r as any).certFile instanceof File ? (r as any).certFile : undefined
    }));

    this.divyangRows = (p.divyangRows ?? []).map(r => ({
      ...r,
      certFile: (r as any).certFile instanceof File ? (r as any).certFile : undefined
    }));

    this.groupInfo = {
      ...this.groupInfo,
      ...(p.groupInfo ?? {}),
      certFile: (p.groupInfo as any)?.certFile instanceof File ? (p.groupInfo as any).certFile : undefined
    };

    this.contactForm = {
      ...this.contactForm,
      ...(p.contactForm ?? {}),
      idFile: (p.contactForm as any)?.idFile instanceof File ? (p.contactForm as any).idFile : undefined
    };

    this.responseData = { ...this.responseData, ...(p.responseData ?? {}) };

    this.onTimingAndGroupChange();
  }

  private loadBookingTypes(): void {
    this.bookingService.getBookingTypes().subscribe({
      next: (data: BookingTypeUI[]) => {
        this.bookingTypes = data ?? [];

        if (!this.bookingTypes.length) {
          this.selectedBookingType = null;
          return;
        }

        const restore = this.pendingInitialPayload ?? this.initialPayload;
        if (restore) {
          this.applyInitialPayload(restore);
          this.pendingInitialPayload = null;
          return;
        }

        this.selectedBookingType = this.bookingTypes[0];
        this.onTimingAndGroupChange();
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading booking types', err);
        this.bookingTypes = [];
        this.selectedBookingType = null;
      }
    });
  }

  private loadIdTypesGeneral(): void {
    this.bookingService.getIdTypes('General').subscribe({
      next: (res: any[]) => (this.idTypesGeneral = res ?? []),
      error: (err: HttpErrorResponse) => console.error('Error loading general ID types', err)
    });
  }

  private loadIdTypesStudent(): void {
    this.bookingService.getIdTypes('Student').subscribe({
      next: (res: any[]) => (this.idTypesStudent = res ?? []),
      error: (err: HttpErrorResponse) => console.error('Error loading student ID types', err)
    });
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  /** old proceed (still exists, but not used by button now) */
  proceed(): void {
    if (!this.canProceed()) {
      const reason = this.getProceedBlockReason();
      alert(reason ? `Cannot proceed: ${reason}` : 'Please complete all required fields.');
      return;
    }

    const payload = this.buildPayload();
    this.draftChange.emit(payload);
    this.proceedToPayment.emit(payload);
  }

  normalizeMobile(val: any): string {
  return String(val ?? '').replace(/\D/g, '').slice(0, 10);
}

private normalizeEmail(val: any): string {
  return String(val ?? '').trim();
}

private isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email);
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

todayIso = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"

clampAge(v: any): number | null {
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  return Math.min(18, Math.max(1, Math.trunc(n)));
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

saving = false;

}