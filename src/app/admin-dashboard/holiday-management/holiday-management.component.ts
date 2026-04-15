import { Component, OnInit } from '@angular/core';
import { Holiday, HolidayService } from '../../services/holiday.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import * as XLSX from 'xlsx';
import { CommonService } from '../../services/common.service';

@Component({
  selector: 'app-holiday-management',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, NgxPaginationModule],
  templateUrl: './holiday-management.component.html',
  styleUrl: './holiday-management.component.css'
})
export class HolidayManagementComponent {
  isLoading = true;
  holiday: any = {};
  holidays: any[] = [];
  tableData: any[] = [];
  p = 1;
  file: File | null = null;

  financialYears: any[] = [];
  holidayTypes: any[] = [];

  constructor(private holidayService: HolidayService, private commonService: CommonService) { }
  ngOnInit(): void {
    this.loadHolidays();
    this.loadHolidayTypes();
    this.loadFinancialYear();

  }


  loadHolidays() {
    this.isLoading = true;
    this.holidayService.getHolidays().subscribe({
      next: (res) => {
        this.holidays = res;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching holidays:', err);
        this.isLoading = false;
      }
    });
  }

  loadFinancialYear() {
    this.commonService.getFinancialYear().subscribe({
      next: (data) => {
        this.financialYears = data;
        if (this.financialYears.length > 0) {
          this.holiday.financialYear = this.financialYears[0].financialYear;
        }
      },
      error: (err) => {
        console.error('Load failed', err);
      }
    });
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
  /* Select Excel file */
  onFileChange(event: any) {

    const target: DataTransfer = event.target;

    if (target.files.length !== 1) return;

    this.file = target.files[0];

  }

  /* Add Manual Row */

  addRow() {

    if (!this.holiday.financialYear ||
      !this.holiday.holidayTypeCode ||
      !this.holiday.holidayDate ||
      !this.holiday.description) {

      alert("Please fill all fields");
      return;
    }

    this.tableData.push({

      financialYear: this.holiday.financialYear,
      holidayTypeCode: this.holiday.holidayTypeCode,
      holidayDate: this.holiday.holidayDate,
      description: this.holiday.description

    });

    this.holiday = {};

  }

  /* Remove Row */

  removeRow(index: number) {

    this.tableData.splice(index, 1);

  }

  /* Upload Excel */

  uploadData() {

    if (!this.file) return;

    const reader = new FileReader();

    reader.onload = (e: any) => {

      const data = new Uint8Array(e.target.result);

      const workbook = XLSX.read(data, { type: 'array' });

      const sheetName = workbook.SheetNames[0];

      const worksheet = workbook.Sheets[sheetName];

      const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet);

      jsonData.forEach(row => {

        if (row['holiday_date']) {

          const excelDate =
            XLSX.SSF.parse_date_code(row['holiday_date']);

          if (excelDate) {

            const jsDate = new Date(
              excelDate.y,
              excelDate.m - 1,
              excelDate.d
            );

            row['holiday_date'] =
              jsDate.toISOString().split('T')[0];

          }

        }

        this.tableData.push({

          financialYear: row.financial_year,
          holidayTypeCode: row.holiday_type_code,
          holidayDate: row.holiday_date,
          description: row.description

        });

      });

    };

    reader.readAsArrayBuffer(this.file);

  }

  isDuplicate(item: any): boolean {
    return this.holidays.some(h =>
      h.financialYear === item.financialYear &&
      h.holidayType?.holidayTypeCode === item.holidayTypeCode &&
      h.holidayDate === item.holidayDate
    );
  }
  /* Save All Data */

  saveAll() {
    if (!this.tableData || this.tableData.length === 0) {
      alert("No data to save");
      return;
    }

    const duplicates = this.tableData.filter(item => this.isDuplicate(item));
    if (duplicates.length > 0) {
      alert(`Duplicate entries found for date(s): ${duplicates.map(d => d.holidayDate).join(', ')}`);
      return;
    }

    for (const item of this.tableData) {
      const payload = {
        financialYear: item.financialYear,
        holidayDate: item.holidayDate,
        holidayType: { holidayTypeCode: item.holidayTypeCode },
        description: item.description
      };

      this.holidayService.addHoliday(payload).subscribe({
        next: () => console.log('Saved holiday:', payload),
        error: (err) => console.error('Error saving holiday:', err)
      });
    }

    alert('All holidays processed.');
    this.tableData = [];
    this.loadHolidays();
  }


  deleteHoliday(id: number) {
    if (!confirm('Are you sure you want to delete this holiday?')) return;

    this.holidayService.deleteHoliday(id).subscribe({
      next: () => {
        alert('Holiday deleted successfully!');
        this.loadHolidays(); // reload list
      },
      error: (err) => {
        console.error('Delete failed:', err);
        alert('Failed to delete holiday.');
        this.loadHolidays();
      }
    });
  }


}
