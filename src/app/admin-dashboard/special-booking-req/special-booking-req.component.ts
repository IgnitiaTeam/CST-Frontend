import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ShowMasterTimeService } from '../../services/show-master-time.service';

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
  paymentStatus:    'Pending' | 'Paid' | 'Waived';
  paymentMode:      'Cash' | 'UPI' | 'Card' | 'Online Transfer';
  transactionId:    string;
  paymentDate:      string;
  rejectionNote:    string;
  actionBy:         string;
  actionAt:         string;
  uploadedDocs:     UploadedDoc[];
  groupType: string;
}

interface ApiApplication {
  showName:          string;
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
  groupType?: string;
}

@Component({
  selector: 'app-special-booking-req',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './special-booking-req.component.html',
  styleUrl: './special-booking-req.component.css'
})
export class SpecialBookingReqComponent implements OnInit {

  activeTab: 'Pending' | 'Approved' = 'Pending';
  showRejectBox: { [id: string]: boolean } = {};
  selectedRequest: SpecialRequest | null = null;
  isLoading = false;
  errorMsg  = '';

   timeSlots: any  = [];
  readonly payStatuses: ('Pending'|'Paid'|'Waived')[] = ['Pending','Paid','Waived'];
  readonly payModes:    ('Cash'|'UPI'|'Card'|'Online Transfer')[] = ['Cash','UPI','Card','Online Transfer'];

  private readonly API_URL  = environment.apiBaseUrl+'/api/special-show-applications';
  private readonly FEE_API  = environment.apiBaseUrl+'/api/fee-configurations/by-show-type';
  private readonly BASE_URL = environment.apiBaseUrl;

  requests: SpecialRequest[] = [];

  constructor(private http: HttpClient,private showMasterTime: ShowMasterTimeService) {}

  ngOnInit(): void {
    this.loadApplications();
    this.loadShowStartTimes();
  }

    formatTime(time: string): string {
  const [hour, minute] = time.split(':');
  const date = new Date();
  date.setHours(+hour, +minute);

  return date
    .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
    .toUpperCase();   // 👈 THIS LINE
}

    loadShowStartTimes() {
  this.showMasterTime.getActiveShows().subscribe({
    next: data => {
      this.timeSlots = data;

      // ✅ Select first time slot by default
      if (this.timeSlots && this.timeSlots.length > 0) {
        this.requests.forEach(req => {
          if (!req.approvalTime) {
            req.approvalTime = this.timeSlots[0].id;
          }
        });
      }
    },
    error: err => console.error('Error loading show times', err)
  });
}

  // ── Load all applications ──────────────────────────────────────────────────
  loadApplications(): void {
    this.isLoading = true;
    this.errorMsg  = '';

    this.http.get<ApiApplication[]>(`${this.API_URL}/applications`).subscribe({
      next: (data) => {
        this.requests  = data.map(app => this.mapApiToRequest(app));
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load special show applications', err);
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

    // Build uploadedDocs from documentPath returned by backend
    const uploadedDocs: UploadedDoc[] = [];
    if (app.documentPath) {
      const fullUrl  = `${this.BASE_URL}/${app.documentPath.replace(/^\/+/, '')}`;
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
      status:           (app.status as ReqStatus) || 'Pending',
      approvalDate:     app.approvalDate    || '',
      approvalTime:     app.approvalTime    || app.preferredTime || '10:00 AM',
      approvalShowType: (app.approvalShowType as 'Regular Show' | 'Special Show') || 'Regular Show',
      paymentAmount:    app.paymentAmount   || 0,
      paymentStatus:    (app.paymentStatus  as 'Pending' | 'Paid' | 'Waived') || 'Pending',
      paymentMode:      'Cash',
      transactionId:    '',
      paymentDate:      '',
      rejectionNote:    app.rejectionNote   || '',
      actionBy:         app.actionBy        || '',
      actionAt:         app.actionAt        || '',
      uploadedDocs,
      groupType: app.groupType || ''
    };
  }

  // ── Fee loader ─────────────────────────────────────────────────────────────
  private loadFeeForRequest(req: SpecialRequest): void {
    if (req.status !== 'Pending' && req.paymentAmount > 0) return;

    const url = `${this.FEE_API}?showType=${req.showFormat}&discountCategoryId=3`;
    this.http.get<number>(url).subscribe({
      next:  (fee) => { req.paymentAmount = Number(fee) * req.groupStrength; },
      error: (err) => { console.error('Failed to load fee', err); req.paymentAmount = 0; }
    });
  }

  // ── Getters ────────────────────────────────────────────────────────────────
  get pendingList():  SpecialRequest[] { return this.requests.filter(r => r.status === 'Pending');  }
  get approvedList(): SpecialRequest[] { return this.requests.filter(r => r.status !== 'Pending');  }
  get activeList():   SpecialRequest[] { return this.activeTab === 'Pending' ? this.pendingList : this.approvedList; }

  // ── Detail panel ──────────────────────────────────────────────────────────
  viewDetail(req: SpecialRequest): void {
    if (this.selectedRequest?.id === req.id) {
      this.selectedRequest = null;
      this.showRejectBox   = {};
      return;
    }
    this.selectedRequest = req;
    this.showRejectBox   = {};
    this.loadFeeForRequest(req);
  }

  closeDetail(): void {
    this.selectedRequest = null;
    this.showRejectBox   = {};
  }

  isExpanded(req: SpecialRequest): boolean {
    return this.selectedRequest?.id === req.id;
  }

  // ── File handling ─────────────────────────────────────────────────────────
  onFileSelected(event: Event, req: SpecialRequest): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    const file    = input.files[0];
    const sizeKb  = Math.round(file.size / 1024);
    const sizeStr = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    req.uploadedDocs = [{ name: file.name, size: sizeStr, url: URL.createObjectURL(file) }];
    input.value = '';
  }

  removeDoc(req: SpecialRequest, index: number): void {
    req.uploadedDocs.splice(index, 1);
  }

  // ── Download on click ─────────────────────────────────────────────────────
  // Called when user clicks the document row in the detail panel.
  // Fetches the file as a Blob and triggers a native Save-As download.
  // Falls back to window.open() if the blob fetch fails (e.g. CORS issue).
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

  getFileIcon(name: string): string {
    const ext = name.split('.').pop()?.toLowerCase() || '';
    if (ext === 'pdf')                            return '📄';
    if (['jpg','jpeg','png','gif'].includes(ext)) return '🖼️';
    if (['doc','docx'].includes(ext))             return '📝';
    if (['xls','xlsx','csv'].includes(ext))       return '📊';
    return '📎';
  }

  // ── Approve ───────────────────────────────────────────────────────────────
  approve(req: SpecialRequest): void {
    const payload = {
      approvalShowType: req.approvalShowType,
      approvalDate:     req.approvalDate,
      approvalTime:     req.approvalTime,
      paymentAmount:    req.paymentAmount,
      paymentStatus:    req.paymentStatus,
      actionBy:         'Admin User'
    };

    this.http.put(`${this.API_URL}/${req.rawId}/approve`, payload).subscribe({
      next: () => {
        req.status   = 'Approved';
        req.actionBy = 'Admin User';
        req.actionAt = new Date().toLocaleString('en-IN');
        this.showRejectBox = {};
      },
      error: (err) => {
        console.error('Approval failed', err);
        alert('Failed to approve booking. Please try again.');
      }
    });
  }

  // ── Reject ────────────────────────────────────────────────────────────────
  toggleRejectBox(req: SpecialRequest): void {
    this.showRejectBox = { ...this.showRejectBox, [req.id]: !this.showRejectBox[req.id] };
  }

  confirmReject(req: SpecialRequest): void {
    this.http.put(`${this.API_URL}/${req.rawId}/reject`, {
      rejectionNote: req.rejectionNote,
      actionBy:      'Admin User'
    }).subscribe({
      next: () => {
        req.status   = 'Rejected';
        req.actionBy = 'Admin User';
        req.actionAt = new Date().toLocaleString('en-IN');
        this.showRejectBox = {};
      },
      error: (err) => {
        console.error('Rejection failed', err);
        alert('Failed to reject booking. Please try again.');
      }
    });
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  formatDate(d: string): string {
    if (!d) return '—';
    const [y, m, day] = d.split('-');
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${day} ${months[+m-1]} ${y}`;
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
    return s === 'Paid' ? 'pay-paid' : s === 'Waived' ? 'pay-waived' : 'pay-pending';
  }

  getPayStatusLabel(s: string): string {
    if (s === 'Paid')   return 'Payment Completed';
    if (s === 'Waived') return 'Payment Waived';
    return 'Payment Pending';
  }

  getStatusLabel(status: ReqStatus, payStatus: string): string {
    if (status === 'Pending')  return '⏳ Awaiting Approval';
    if (status === 'Approved') {
      return payStatus === 'Paid'
        ? '✅ Booking Approved · Payment Completed'
        : '✅ Booking Approved Successfully';
    }
    return '❌ Booking Rejected';
  }
}