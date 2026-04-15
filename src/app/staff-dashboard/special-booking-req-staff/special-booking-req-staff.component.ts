import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { environment } from '../../../environments/environment';

type ReqStatus = 'Pending' | 'Approved' | 'Rejected';

interface UploadedDoc {
  name: string;
  size: string;
  url:  string;
}

interface SpecialRequest {
  rawId:            string;
  id:               string;
  submittedAt:      string;
  dateFilled:       string;
  orgName:          string;
  contactPerson:    string;
  email:            string;
  mobile:           string;
  idType:           string;
  groupStrength:    number;
  addressLine:      string;
  city:             string;
  state:            string;
  pincode:          string;
  showName:         string;
  showType:         string;
  showFormat:       '2D' | '3D';
  preferredDate:    string;
  preferredTime:    string;
  duration:         string;
  audienceType:     string;
  language:         string;
  remarks:          string;
  status:           ReqStatus;
  approvalDate:     string;
  approvalTime:     string;
  approvalShowType: 'Regular Show' | 'Special Show';
  paymentAmount:    number;

  paymentStatus: 'PENDING' | 'PAID' | 'WAIVED';
  paymentMode: 'CASH' | 'ONLINE';
  // paymentStatus:    'Pending' | 'PAID' | 'Waived';
  // paymentMode:      'Cash' | 'UPI';
  transactionId:    string;
  paymentDate:      string;
  rejectionNote:    string;
  actionBy:         string;
  actionAt:         string;
  uploadedDocs:     UploadedDoc[];
  // Staff payment fields
  staffPaymentMode:   'Cash' | 'UPI' ;
  staffTransactionId: string;
  staffPaymentDate:   string;
  staffPaymentDoneBy: string;
  staffPaymentDoneAt: string;
  paymentDoneByStaff: boolean;
  groupType: string;
}

// Shape returned by Spring Boot API
interface ApiApplication {
  groupType: string;
  id:                string;
  organizationName:  string;
  contactPerson:     string;
  email:             string;
  mobile:            string;
  idType:            string;
  groupStrength:     number;
  preferredDate:     string;
  preferredTime:     string;
  language:          string;
  showType:          string;
  showName:          string;
  address:           string;
  circumstance:      string;
  remarks:           string;
  status?:           string;
  createdAt?:        string;
  documentPath?:     string | null;
  approvalDate?:     string;
  approvalTime?:     string;
  approvalShowType?: string;
  paymentAmount?:    number;
  paymentStatus?:    string;
  rejectionNote?:    string;
  actionBy?:         string;
  actionAt?:         string;
  paymentType:   string;
}

@Component({
  selector: 'app-special-booking-req-staff',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './special-booking-req-staff.component.html',
  styleUrl: './special-booking-req-staff.component.css'
})
export class SpecialBookingReqStaffComponent implements OnInit {

  activeTab: 'Approved' | 'Rejected' = 'Approved';
  selectedRequest: SpecialRequest | null = null;
  showPaymentBox: { [id: string]: boolean } = {};
  isLoading = false;
  errorMsg  = '';

  readonly payModes: ('Cash' | 'Online')[] = ['Cash', 'Online'];
    private baseUrl = environment.apiBaseUrl+'/api/special-show-payment'; // 
  private readonly API_URL  = environment.apiBaseUrl+'/api/special-show-applications';
  private readonly BASE_URL = environment.apiBaseUrl;

  requests: SpecialRequest[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadApplications();
  }

  // ── Load all applications from API ────────────────────────────────────────
  loadApplications(): void {
    this.isLoading = true;
    this.errorMsg  = '';

    this.http.get<ApiApplication[]>(`${this.API_URL}/applications`).subscribe({
      next: (data) => {
        this.requests = data
          .filter(app => app.status === 'Approved' || app.status === 'Rejected')
          .map(app => this.mapApiToRequest(app));
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load applications', err);
        this.errorMsg  = 'Failed to load requests. Please try again.';
        this.isLoading = false;
      }
    });
  }

  // ── Map API → SpecialRequest ───────────────────────────────────────────────
  private mapApiToRequest(app: ApiApplication): SpecialRequest {
    const addressParts = (app.address || '').split(',');
    const submittedAt  = app.createdAt ? this.formatApiDate(app.createdAt) : '—';
    const rawId        = app.id?.toString() || '';
    const reqId        = `SPR-${rawId.substring(0, 8).toUpperCase()}`;
    const showFormat: '2D' | '3D' =
      (app.showType || '').toUpperCase() === '3D' ? '3D' : '2D';

    const uploadedDocs: UploadedDoc[] = [];
    if (app.documentPath) {
      const fullUrl  = `${this.API_URL}/${app.documentPath.replace(/^\/+/, '')}`;
      const fileName = app.documentPath.split('/').pop() || 'document';
      uploadedDocs.push({ name: fileName, size: '', url: fullUrl });
    }

    return {
      rawId,
      id:               reqId,
      submittedAt,
      dateFilled:       app.createdAt ? app.createdAt.substring(0, 10) : '',
      orgName:          app.organizationName || '',
      contactPerson:    app.contactPerson    || '',
      email:            app.email            || '',
      mobile:           app.mobile           || '',
      idType:           app.idType           || '',
      groupStrength:    app.groupStrength     || 0,
      addressLine:      addressParts[0]?.trim() || app.address || '',
      city:             addressParts[1]?.trim() || '',
      state:            addressParts[2]?.split('-')[0]?.trim() || '',
      pincode:          addressParts[2]?.split('-')[1]?.trim() || '',
      showName:         app.showName  || '—',
      showType:         app.showType  || '',
      showFormat,
      preferredDate:    app.preferredDate || '',
      preferredTime:    app.preferredTime || '',
      duration:         '—',
      audienceType:     '—',
      language:         app.language  || '',
      remarks:          app.remarks   || '',
      status:           (app.status as ReqStatus),
      approvalDate:     app.approvalDate    || '',
      approvalTime:     app.approvalTime    || app.preferredTime || '',
      approvalShowType: (app.approvalShowType as 'Regular Show' | 'Special Show') || 'Regular Show',
      paymentAmount:    app.paymentAmount   || 0,
      paymentStatus: ( app.paymentStatus?.toUpperCase() === 'PAID' ? 'PAID' : app.paymentStatus?.toUpperCase() === 'WAIVED' ? 'WAIVED' : 'PENDING'
       ) as 'PENDING' | 'PAID' | 'WAIVED',
      paymentMode: (app.paymentType?.toUpperCase() === 'ONLINE' ? 'ONLINE' : 'CASH') as 'CASH' | 'ONLINE',
      // paymentStatus:    (app.paymentStatus  as 'Pending' | 'PAID' | 'Waived') || 'Pending',
      // paymentMode:      'Cash',
      transactionId:    '',
      paymentDate:      '',
      rejectionNote:    app.rejectionNote   || '',
      actionBy:         app.actionBy        || '',
      actionAt:         app.actionAt        || '',
      uploadedDocs,
      staffPaymentMode:   'Cash',
      staffTransactionId: '',
      staffPaymentDate:   '',
      staffPaymentDoneBy: '',
      staffPaymentDoneAt: '',
      paymentDoneByStaff: app.paymentStatus === 'Paid',
      groupType: app.groupType || '',
    };
  }

  // ── Getters ────────────────────────────────────────────────────────────────
  get approvedList(): SpecialRequest[] { return this.requests.filter(r => r.status === 'Approved'); }
  get rejectedList(): SpecialRequest[] { return this.requests.filter(r => r.status === 'Rejected'); }
  get activeList():   SpecialRequest[] { return this.activeTab === 'Approved' ? this.approvedList : this.rejectedList; }

  // ── Detail panel ──────────────────────────────────────────────────────────
  viewDetail(req: SpecialRequest): void {
    this.selectedRequest = this.selectedRequest?.id === req.id ? null : req;
    if (this.showPaymentBox[req.id]) {
      this.showPaymentBox = { ...this.showPaymentBox, [req.id]: false };
    }
  }

  closeDetail(): void {
    this.selectedRequest = null;
    this.showPaymentBox  = {};
  }

  isExpanded(req: SpecialRequest): boolean {
    return this.selectedRequest?.id === req.id;
  }

  // ── Payment ───────────────────────────────────────────────────────────────
  togglePaymentBox(req: SpecialRequest): void {
    if (this.selectedRequest?.id === req.id) {
      this.selectedRequest = null;
    }
    this.showPaymentBox = { ...this.showPaymentBox, [req.id]: !this.showPaymentBox[req.id] };
  }

  confirmPayment(req: SpecialRequest): void {
 const isConfirmed = confirm('Are you sure you want to confirm this payment?');

  if (!isConfirmed) {
    return; // ❌ Stop if user clicks Cancel
  }
  const payload = {
    requestId: req.rawId,
    paymentModes :req.staffPaymentMode
  };

  this.http.post(`${this.baseUrl}/collect`, payload).subscribe({

    next: (res: any) => {
      // ✅ 🔥 REDIRECT TO SUCCESS PAGE
      if (res.redirectUrl) {
        window.location.href = res.redirectUrl;
      }

    },

    error: (err) => {
      console.error('Payment collection failed', err);
      alert('Failed to collect payment. Please try again.');
    }

  });
}

  // Cash → valid immediately; UPI → requires transaction ID
  isPaymentValid(req: SpecialRequest): boolean {
    // if (req.staffPaymentMode === 'UPI' && !req.staffTransactionId.trim()) return false;
    return true;
  }

  // ── Download document ─────────────────────────────────────────────────────
  downloadDoc(doc: UploadedDoc): void {
    this.http.get(doc.url, { responseType: 'blob' }).subscribe({
      next: (blob) => {
        const objectUrl      = URL.createObjectURL(blob);
        const anchor         = document.createElement('a');
        anchor.href          = objectUrl;
        anchor.download      = doc.name;
        anchor.style.display = 'none';
        document.body.appendChild(anchor);
        anchor.click();
        setTimeout(() => {
          URL.revokeObjectURL(objectUrl);
          document.body.removeChild(anchor);
        }, 200);
      },
      error: (err) => {
        console.error('Blob download failed, opening in new tab:', err);
        window.open(doc.url, '_blank');
      }
    });
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  getFileIcon(name: string): string {
    const ext = name.split('.').pop()?.toLowerCase() || '';
    if (ext === 'pdf')                            return '📄';
    if (['jpg','jpeg','png','gif'].includes(ext)) return '🖼️';
    if (['doc','docx'].includes(ext))             return '📝';
    if (['xls','xlsx','csv'].includes(ext))       return '📊';
    return '📎';
  }

  formatDate(d: string): string {
    if (!d) return '—';
    const [y, m, day] = d.split('-');
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${day} ${months[+m - 1]} ${y}`;
  }

  private formatApiDate(iso: string): string {
    try {
      const d     = new Date(iso);
      const day   = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year  = d.getFullYear();
      let   hours = d.getHours();
      const mins  = String(d.getMinutes()).padStart(2, '0');
      const ampm  = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      return `${day}-${month}-${year} ${String(hours).padStart(2,'0')}:${mins} ${ampm}`;
    } catch {
      return iso;
    }
  }

  getPayClass(s: string): string {
  return s === 'PAID'
    ? 'pay-paid'
    : s === 'WAIVED'
    ? 'pay-waived'
    : 'pay-pending';
}
}
