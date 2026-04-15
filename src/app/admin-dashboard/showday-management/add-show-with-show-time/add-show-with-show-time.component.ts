import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { ManageShowTimeService } from '../../../services/manage-show-time.service';
import { CommonModule } from '@angular/common';
import { ShowMasterTimeService } from '../../../services/show-master-time.service';
import { FormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { ShowWithTimeServiceService } from '../../../services/show-with-time-service.service';

@Component({
  selector: 'app-add-show-with-show-time',
  standalone: true,
  imports: [CommonModule, FormsModule,NgxPaginationModule],
  templateUrl: './add-show-with-show-time.component.html',
  styleUrl: './add-show-with-show-time.component.css'
})
export class AddShowWithShowTimeComponent {
  /// load Show Data
  p = 1;
  saveshows: any[] = [];

  showTimes: any[] = [];
  selectedShowName: string = '';
  selectedShowId: number = 0;

  selectedStatus: string = 'ACTIVE';
  selectedShow: any = null;

  showSaveTimes: any[] = [];

  constructor(private http: HttpClient, private showService: ManageShowTimeService, private showMasterTime: ShowMasterTimeService,private showWithTimeService:ShowWithTimeServiceService) { }

  ngOnInit(): void {
    this.loadSaveDropShows();
    this.loadSaveTimes();
  }


  loadSaveDropShows() {
    this.showService.getAllShows().subscribe({
      next: data => this.saveshows = data,
      error: err => console.error(err)
    });
  }

  // onShowChange(event: any) {
  //   const showId = +event.target.value; // dropdown selected id
  //   const selectedShow = this.saveshows.find(s => s.showId === this.selectedShowId);
  //   this.selectedShowName = selectedShow ? selectedShow.showName : '';
  //   this.selectedShowId = showId; // store for save payload

  //   // Load show times from TIME API
  //   this.loadShowTimes();
  // }

  onShowChange(event: any) {
  const showId = +event.target.value; // dropdown selected id
  this.selectedShowId = showId;       // store for save payload first

  // Find the selected show using showId
  const selectedShow = this.saveshows.find(s => s.showId === showId);
  this.selectedShowName = selectedShow ? selectedShow.showName : '';

  // Load show times for this show
  this.loadShowTimes();
  this.loadSaveTimes();
}

   ////////////Load Show Tiem
  loadShowTimes() {
    this.showMasterTime.getActiveShows().subscribe({
      next: data => {
        this.showTimes = data.map(st => ({
          ...st,
          status: st.status === 'A'
          ? 'ACTIVE'
          : st.status === 'I'
            ? 'INACTIVE'
            : st.status
     
        }));
      },
      error: err => console.error('Error loading show times', err)
    });
  }

  loadSaveTimes() {
    this.showMasterTime.getSaveShowTimes().subscribe({
      next: data => {
        this.showSaveTimes = data.map(st => ({
          ...st,
          status: st.status === 'A'
          ? 'ACTIVE'
          : st.status === 'I'
            ? 'INACTIVE'
            : st.status
     
        }));
      },
      error: err => console.error('Error loading show times', err)
    });
  }




  deleteTime(id: number) {
    console.log('Deleting show time with id:', id);
    this.showTimes = this.showTimes.filter(st => st.id !== id);
  }

  saveShowTimes() {
    if (!this.showTimes || this.showTimes.length === 0) {
      console.warn('No show times to save');
      return;
    }

    // Map showTimes to backend format
    const payload = this.showTimes.map(st => ({
      timeId: st.id,              // your unique time id
      showId: this.selectedShowId, // store selected show id from dropdown
      status: st.status === 'ACTIVE' ? 'A' : 'C'  // map to backend code
    }));

    console.log('Payload to save:', payload);

    this.showMasterTime.saveShowTimes(payload).subscribe({
      next: res => {
        console.log('Show times saved successfully', res);
        alert('Show times saved successfully!');
        // Optional: reload table after save
        // this.loadShowTimes(this.selectedShowId);
        this.loadSaveTimes();
      },
       error: err => {
    console.error('Error saving show times', err);

    // Extract meaningful message
    let msg = 'Failed to save show times!';
    
    // Angular HttpClient error structure
    if (err.error) {
      // If backend returns JSON error object
      if (err.error.message) {
        msg = err.error.message;
      } else if (typeof err.error === 'string') {
        msg = err.error; // sometimes backend returns plain text
      }
    } else if (err.message) {
      msg = err.message; // fallback for network errors
    }

    alert(msg);
  }
    });
  }


    // 🔥 Update ONLY status
    updateStatus(st: any) {
      const statusLetter = st.status.charAt(0).toUpperCase(); // "A" or "I"
    this.showWithTimeService.updateStatus(st.id, statusLetter).subscribe({
      next: (res) => {
        console.log('Status updated successfully', res);
        alert(`Status for "${st.showName}" updated to "${st.status}"`);
      },
      error: (err) => {
        console.error('Error updating status', err);
        alert('Failed to update status. Please try again.');
      }
    });
  }


}
