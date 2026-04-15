import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BookingTicketServiceService } from '../../services/booking-ticket-service.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';



export interface bookingDetail {
  address: string;
  fullName: string;
  email: string;
  bookingStatus: string;
  totalAmount: number;
  paymentType: string;
  mobile: string;
  bookingType: string;

  bookingIdRef: string;
  showDate: string;
  showType: string;
  showName: string;
  showLanguage: string;

  seatsNoAllocated: string | null;
  bookingOn: string | null;

  schoolOrOrganizationName: string;
  planetarium: string;

  seatsAllocated: string | null;
  qrCode: string | null;
  ticketId: string | null;
}
export interface Booking {
  bookingId: number;
  bookingDate: string;
  showDate: string;
  showId: number;
  showTimeId: number;
  bookingType: string;

  childTicket: number;
  studentTicket: number;
  adultTicket: number;
  divyangTicket: number;
  totalTickets: number;

  fullName: string;
  mobile: string;
  email: string;
  address: string;

  idProofType: string;
  idProofDocument: string;

  bookingReference: string;
  bookingStatus: string;

  totalAmount: number;
  paymentType: string;
  ticketid: string;

  childrenDetails: Child[];
  studentDetails: Student[];
  divyangDetails: Divyang[];
}

export interface Child {
  id: number;
  fullName: string;
  age: number;
  certificateNo: string;
  dob: string;
  uploaddocument: string;
}

export interface Student {
  id: number;
  fullName: string;
  age: number;
  idType: string;
  certificateNo: string;
  uploaddocument: string;
}

export interface Divyang {
  id: number;
  fullName: string;
  age: number;
  catogory: string;
  uploaddocument: string;
}

@Component({
  selector: 'app-payment-lookup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payment-lookup.component.html',
  styleUrl: './payment-lookup.component.css'
})
export class PaymentLookupComponent {

  showConfirmation = false;
showPaymentPanel = false;
  searchQuery: string = '';
  booking: any = null;
amountReceived = '';
  bookingDetail: any = null;

  loading: boolean = false;
  errorMsg: string = '';
   paymentSuccess = false;

  hintIds: string[] = [
    'REF202526GEN41'
  ];

  constructor(private http: HttpClient, private router: Router, private bookingService: BookingTicketServiceService) { }
  //baseFileUrl = environment.apiBaseUrl + '/uploads/'; // change if needed
  baseFileUrl = environment.apiBaseUrl + '/cstdata/doc/uploads/'; // change if needed
  // 🔍 SEARCH FUNCTION
  search() {
    if (!this.searchQuery.trim()) return;

    this.loading = true;
    this.errorMsg = '';
    this.booking = null;

    this.bookingService.getCounterDetailById(this.searchQuery)
      .subscribe({
        next: (res) => {
          this.bookingDetail = res;
          this.loading = false;
        },
        error: (err) => {
          this.errorMsg = 'Booking not found';
          this.loading = false;
        }
      });

    //this.http.get<any>(`/api/booking/search?bookingReference=${this.searchQuery}`)
    this.bookingService.getBookingById(this.searchQuery)
      .subscribe({
        next: (res) => {
          this.booking = res;
          this.loading = false;
        },
        error: (err) => {
          this.errorMsg = 'Booking not found';
          this.loading = false;
        }
      });

    
       
  }



  openDoc(file: string) {
    window.open(this.baseFileUrl + file, '_blank');
  }
   showPaymentOptions = false;
  selectedPayment: string = '';


  message: string = '';
  messageType: 'success' | 'error' = 'success';
  isLoading: boolean = false;

  // collectPayment() {
  //   const confirmPay = confirm('Are you sure to proceed for payment?');
  //   if (!confirmPay) return;
  //   // ✅ Validate payment selection
  //   if (!this.booking.paymentMethod) {
  //     alert('Please select a payment method');
  //     return;
  //   }

  //   // ✅ Validate payment type
  //   if (!['CASH', 'ONLINE'].includes(this.booking.paymentMethod)) {
  //     alert('Invalid payment method');
  //     return;
  //   }

  //   // ✅ Common fields
  //   const name: string = this.bookingDetail.fullName;
  //   const phone: string = this.bookingDetail.mobile;
  //   const email: string = this.bookingDetail.email;
  //   const address: string = this.bookingDetail.address;

  //   // ✅ Conditional field
  //   let schoolName: string = '';
  //   if (
  //     this.bookingDetail.bookingType === 'General Group' ||
  //     this.bookingDetail.bookingType === 'Student Group'
  //   ) {
  //     schoolName = this.bookingDetail.schoolOrOrganizationName;
  //   }

  //   // ✅ Payload
  //   const payload = {
  //     showDate: this.bookingDetail.showDate,
  //     bookingReference: this.bookingDetail.bookingIdRef,
  //     bookingType: this.bookingDetail.bookingType,
  //     bookingStatus: this.bookingDetail.bookingStatus,
  //     totalAmount: this.bookingDetail.totalAmount,
  //     fullName: name,
  //     mobile: phone,
  //     email: email,
  //     address: address,
  //     schoolOrOrganizationName: schoolName,
  //     paymentType: this.selectedPayment
  //   };

  //   console.log('Booking Payload:', JSON.stringify(payload, null, 2));

  //   // ✅ FormData for Spring Boot (multipart)
  //   const formData = new FormData();
  //   formData.append(
  //     'ticketBookingMaster',
  //     new Blob([JSON.stringify(payload)], { type: 'application/json' })
  //   );

  //   // ✅ Prevent multiple clicks
  //   this.isLoading = true;

  //   // ✅ API Call
  //   this.bookingService.payementCollectAtStaffCounter(formData).subscribe({
  //     next: (res: any) => {
  //       console.log('Response:', res);

  //       // ✅ Show success AFTER API success
  //       alert('Payment Collected via ' + this.selectedPayment);

  //       if (res?.status === 'CASH') {
  //         // 👉 Handle CASH success (e.g., show confirmation page)

  //         this.bookingDetail.qrCode = res.qrCode,
  //           this.bookingDetail.ticketNo = res.ticketNo,
  //           this.showConfirmation = true;

  //       } else if (res?.status === 'ONLINE') {
  //         // 👉 Redirect to payment gateway
  //         if (res?.redirectUrl) {
  //           window.location.href = res.redirectUrl;
  //         } else {
  //           alert('Payment gateway URL missing');
  //         }
  //       }
  //     },

  //     error: (err) => {
  //       console.error('Save failed', err);

  //       // ✅ Better error handling
  //       this.message = err?.error?.message || 'Booking failed!';
  //       this.messageType = 'error';

  //       alert(this.message);
  //     },

  //     complete: () => {
  //       // ✅ Stop loader
  //       this.isLoading = false;
  //     }
  //   });
  // }

  collectPayment() {
  if (this.isLoading) return;

  const confirmPay = confirm('Are you sure to proceed for payment?');
  if (!confirmPay) return;

  if (!this.booking.paymentMethod) {
    alert('Please select a payment method');
    return;
  }

  if (!['CASH', 'ONLINE'].includes(this.booking.paymentMethod)) {
    alert('Invalid payment method');
    return;
  }

  const payload = {
    showDate: this.bookingDetail?.showDate,
    bookingReference: this.bookingDetail?.bookingIdRef,
    bookingType: this.bookingDetail?.bookingType,
    bookingStatus: this.bookingDetail?.bookingStatus,
    totalAmount: this.bookingDetail?.totalAmount,
    fullName: this.bookingDetail?.fullName,
    mobile: this.bookingDetail?.mobile,
    email: this.bookingDetail?.email,
    address: this.bookingDetail?.address,
    schoolOrOrganizationName: this.bookingDetail?.schoolOrOrganizationName || '',
    paymentType: this.booking.paymentMethod // ✅ FIXED
  };

  const formData = new FormData();
  formData.append(
    'ticketBookingMaster',
    new Blob([JSON.stringify(payload)], { type: 'application/json' })
  );

  this.isLoading = true;

  this.bookingService.payementCollectAtStaffCounter(formData).subscribe({
    next: (res: any) => {

      alert('Payment Collected via ' + this.booking.paymentMethod);

      if (this.booking.paymentMethod === 'CASH') {
        this.bookingDetail.qrCode = res.qrCode;
        this.bookingDetail.ticketNo = res.ticketNo;
        this.showConfirmation = true;
      } else if (this.booking.paymentMethod === 'ONLINE') {
        if (res?.redirectUrl) {
          window.location.href = res.redirectUrl;
        } else {
          alert('Payment gateway URL missing');
        }
      }
    },

    error: (err) => {
      alert(err?.error?.message || 'Payment failed!');
    },

    complete: () => {
      this.isLoading = false;
    }
  });
}

showPopup = false;
selectedType: string = '';
popupTitle: string = '';

openPopup(type: string) {
  this.selectedType = type;
  this.showPopup = true;

  if (type === 'child') this.popupTitle = '🧒 Children Details';
  if (type === 'student') this.popupTitle = '🎓 Student Details';
  if (type === 'divyang') this.popupTitle = '♿ Divyang Details';
  if (type === 'adult') this.popupTitle = '🧑 Adult Details';
}

closePopup() {
  this.showPopup = false;
}

  // ❌ CLEAR INPUT
  clear() {
    this.searchQuery = '';
    this.booking = null;
    this.errorMsg = '';
    this.showConfirmation=false;
  }

  // ✅ PRINT / DOWNLOAD
  downloadTicket(): void {
    window.print();
  }

  // ✅ RESEND EMAIL (you can integrate API later)
  resendEmail(): void {
    alert('E-ticket resent successfully');
  }

  // ✅ RESET / BACK
  resetBooking(): void {
    this.router.navigate(['/staff-dashboard/booking-dashbaord']);
  }
  getStatusClass(s: string): string {
    return s === 'Paid' ? 'status-paid' : s === 'Pending' ? 'status-pending' : 'status-cancelled';
  }

  hasSeatInfo(): boolean {
    return !!this.bookingDetail && this.bookingDetail.seatsAllocated.length > 0;
  }

  getSeatCategoryClass(cat: string): string { return 'seat-cat-' + cat; }

  getSeatCategoryLabel(cat: string): string {
    const map: Record<string, string> = {
      children: 'Child', student: 'Student', adult: 'Adult', divyang: 'Divyang'
    };
    return map[cat] ?? cat;
  }

  printTicket(): void { window.print(); }
  // ✅ FORMAT DATE
  formatDate(d: Date | null): string {
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }


  get canCollectPayment(): boolean {
    return !!this.bookingDetail && this.bookingDetail.paymentStatus === 'Pending';
  }

 

openPaymentPanel() {
  this.showPaymentPanel = true;

  // ✅ Auto-select based on customer choice
  if (this.booking.paymentType === 'PAYATCOUNTER') {
    this.booking.paymentMethod = 'CASH';
  } else {
    this.booking.paymentMethod = 'ONLINE';
  }
}

closePaymentPanel() {
  this.showPaymentPanel = false;
}





}