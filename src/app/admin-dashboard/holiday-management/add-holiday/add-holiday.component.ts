import { Component, OnInit } from '@angular/core';
import { HolidayService } from '../../../services/holiday.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-add-holiday',
  standalone: true,           // ✅ REQUIRED
  imports: [CommonModule,FormsModule],
  templateUrl: './add-holiday.component.html',
  styleUrl: './add-holiday.component.css'
})
export class AddHolidayComponent implements OnInit{

      // This will hold data coming from DB
  holidayTypes: any[] = [];

  // Form model
 holiday = {
  holidayDate: '',
  holidayTypeCode: '',
  description: ''
};

  constructor(private holidayService: HolidayService) {}

  ngOnInit(): void {
    this.loadHolidayTypes();
  }

loadHolidayTypes() {
  this.holidayService.getHolidayTypes().subscribe({
    next: (res) => {
      this.holidayTypes = res;

      // Default selected value
      if (this.holidayTypes.length > 0) {
        this.holiday.holidayTypeCode = this.holidayTypes[0].holidayTypeCode;
      }
    },
    error: (err) => {
      console.error('Error loading holiday types', err);
    }
  });
}


// Save holiday Data

submitForm() {
  const payload = {
    holidayDate: this.holiday.holidayDate,
    holidayType: { holidayTypeCode: this.holiday.holidayTypeCode },
    description: this.holiday.description
  };

  console.log('Submitting payload:', payload);

  this.holidayService.addHoliday(payload).subscribe({
    next: () => {
      alert('Holiday added successfully!');
      // Reset form
      this.holiday = {
        holidayDate: '',
        holidayTypeCode: this.holidayTypes.length > 0 ? this.holidayTypes[0].holidayTypeCode : '',
        description: ''
      };
    },
    error: (err) => {
      console.error('Error adding holiday:', err);
      alert('Failed to add holiday.');
    }
  });
}


}