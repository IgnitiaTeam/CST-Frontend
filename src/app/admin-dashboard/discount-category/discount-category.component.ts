import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { BookingCategorMasterService } from '../../services/booking-categor-master.service';
import { CommonModule } from '@angular/common';
import { DiscountCategoryMasterService } from '../../services/discount-category-master.service';
import { NgxPaginationModule } from 'ngx-pagination';

@Component({
  selector: 'app-discount-category',
  imports: [CommonModule, ReactiveFormsModule,FormsModule,NgxPaginationModule],
  templateUrl: './discount-category.component.html',
  styleUrl: './discount-category.component.css'
})
export class DiscountCategoryComponent {
   p = 1;
  bookingForm!: FormGroup;
  bookingCategoryList: any[] = [];
  constructor(private fb: FormBuilder,private discountCategoryMasterService: DiscountCategoryMasterService) {}

  ngOnInit(): void {
    this.loadCategories();
    this.bookingForm = this.fb.group({
      categoryName: ['', Validators.required],
      categoryStrength: ['', Validators.required],
      status: ['', Validators.required]
    });
  }

   loadCategories() {
    this.discountCategoryMasterService.getAllCategories().subscribe({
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
    formData.status = formData.status === 'ACTIVE' ? 'A' : 'I';
    // Optional: fix text formatting
    formData.categoryName = formData.categoryName.trim();
    console.log("formData--"+formData)

    this.discountCategoryMasterService.saveCategory(formData).subscribe({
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
