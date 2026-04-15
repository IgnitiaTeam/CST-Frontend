import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { BookingCategorMasterService } from '../../services/booking-categor-master.service';
import { NgxPaginationModule } from 'ngx-pagination';

@Component({
  selector: 'app-booking-category-master',
   standalone: true,
  imports: [CommonModule, ReactiveFormsModule,FormsModule,NgxPaginationModule],
  templateUrl: './booking-category-master.component.html',
  styleUrl: './booking-category-master.component.css'
})
export class BookingCategoryMasterComponent implements OnInit {
    p = 1; 
  bookingForm!: FormGroup;
  bookingCategoryList: any[] = [];
  constructor(private fb: FormBuilder,private bookingCategorMasterService: BookingCategorMasterService) {}

  ngOnInit(): void {
    this.loadCategories();
    this.bookingForm = this.fb.group({
      categoryName: ['', Validators.required],
      requiredDocument: ['', Validators.required],
      status: ['', Validators.required]
    });
  }

   loadCategories() {
    this.bookingCategorMasterService.getAllCategories().subscribe({
      next: (data) => {
        this.bookingCategoryList = data;
      },
      error: (err) => {
        console.error('Load failed', err);
      }
    });
    
  }

  onSubmit() {
  if (this.bookingForm.valid) {
    const formData = this.bookingForm.value;

    // // Convert short status to full status
    // if (formData.status === 'A') formData.status = 'ACTIVE';
    // if (formData.status === 'I') formData.status = 'INACTIVE';

    //formData.status === 'ACTIVE' ? 'A' : 'I';

    formData.status = formData.status === 'ACTIVE' ? 'A' : 'I';
      

    // Optional: fix text formatting
    formData.categoryName = formData.categoryName.trim();
    formData.requiredDocument = formData.requiredDocument.trim();

    console.log("formData--"+formData)

    this.bookingCategorMasterService.saveCategory(formData).subscribe({
      next: (res) => {
        console.log('Saved successfully:', res);
        this.bookingForm.reset();
        this.loadCategories();
      },
      error: (err) => console.error('Error saving data:', err)
    });
  }
}

 editStatus(item: any) {
    if (!confirm('Are you sure you want to Change Status?')) {
    return;
  }
  // Just toggle status manually if needed
  item.status = item.status === 'A' ? 'I' : 'A';

  // Or call backend to save the change
  this.onStatusChange(item);
}


onStatusChange(item: any) {
  // const payload = {
  //   status: item.status
  // };

  // this.bookingCategorMasterService.updateAuditoriumStatus(payload).subscribe({
  //   next: res => {
  //     console.log('Status updated', res);
  //     this.message = 'Status updated successfully!';
  //     this.messageType = 'success';
  //   },
  //   error: err => {
  //     console.error('Failed to update status', err);
  //     this.message = 'Failed to update status.';
  //     this.messageType = 'error';
  //   }
  // });
}

}
