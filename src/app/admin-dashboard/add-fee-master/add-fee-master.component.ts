import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { FeeMasterService } from '../../services/fee-master.service';
import { BookingCategorMasterService } from '../../services/booking-categor-master.service';
import { Fee } from '../../models/fee-master-dto';
import { MatButtonModule } from '@angular/material/button';
import { DiscountCategoryMasterService } from '../../services/discount-category-master.service';
import { CommonService } from '../../services/common.service';
import { HttpClient } from '@angular/common/http';
import { ManageShowTimeService } from '../../services/manage-show-time.service';
import { ShowMasterTimeService } from '../../services/show-master-time.service';
import { ShowWithTimeServiceService } from '../../services/show-with-time-service.service';
import { NgxPaginationModule } from 'ngx-pagination';

@Component({
  selector: 'app-add-fee-master',
  standalone: true,
  imports: [CommonModule, FormsModule, NgxPaginationModule],
  templateUrl: './add-fee-master.component.html',
  styleUrls: ['./add-fee-master.component.css']
})
export class AddFeeMasterComponent  {
   /// load Show Data
  p = 1;
  saveshows: any[] = [];

  showTimes: any[] = [];
  selectedShowName: string = '';
  selectedShowId: number = 0;

  selectedStatus: string = 'ACTIVE';
  selectedShow: any = null;

  showSaveTimes: any[] = [];

  constructor(private http: HttpClient, private feeService: FeeMasterService, 
    private discountCategorMasterService: DiscountCategoryMasterService, 
    private showService: ManageShowTimeService, private showMasterTime: ShowMasterTimeService, 
    private showWithTimeService: ShowWithTimeServiceService) { }

  ngOnInit(): void {
    this.loadSaveDropShows();
    this.loadSaveTimes();
  }


  loadSaveDropShows() {
    this.discountCategorMasterService.getAllCategories().subscribe({
      next: data => this.saveshows = data,
      error: err => console.error(err)
    });
  }



  onShowChange(event: any) {
    const showId = +event.target.value; // dropdown selected id
    this.selectedShowId = showId;       // store for save payload first

    // Find the selected show using showId
    const selectedShow = this.saveshows.find(s => s.showId === showId);
    this.selectedShowName = selectedShow ? selectedShow.showName : '';

    // Load show times for this show
    this.loadShowTimes(this.selectedShowId);
    this.loadSaveTimes();
  }

  ////////////Load Show Tiem
loadShowTimes(categoryId: number) {
  this.feeService.getShowAndWeekWisefee(categoryId).subscribe({
    next: (data: any[]) => {

      this.showTimes = data.map(st => ({
        ...st,
        fee2D: st.fee2D ?? 0,
        fee3D: st.fee3D ?? 0
      }));

    },
    error: err => {
      console.error('Error loading show times', err);
    }
  });
}

  loadSaveTimes() {
    this.feeService.getFees().subscribe({
      next: data => {
        this.showSaveTimes = data;
      },
      error: err => console.error('Error loading show times', err)
    });
  }


  deleteTime(index: number) {

    if (confirm('Are you sure you want to remove this row?')) {

      this.showTimes.splice(index, 1);

    }

  }


  saveShowTimes() {

  const payload = this.showTimes.map(st => ({
    discountCategoryId: st.id,
    dayName: st.name,
    fee2D: st.fee2D,
    fee3D: st.fee3D
  }));

  console.log("Payload to save:", payload);

  this.feeService.saveFee(payload).subscribe({
    next: (res) => {
      console.log("Saved successfully", res);
      alert("Fees saved successfully");
      this.resetForm();
    },
    error: (err) => {
      console.error("Error saving fees", err);
      alert("Error while saving");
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

  
  resetForm() {
    window.location.reload();
    
  }


}