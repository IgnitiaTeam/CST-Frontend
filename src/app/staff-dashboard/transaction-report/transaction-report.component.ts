import { Component } from '@angular/core';
import { BookingReportService } from '../../services/booking-report.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';

export interface TransactionReport {
  ticketid: string;
  type: string;              // Deposit / Deduction
  dateDt: string | null;     // can be null
  paymentType: string;
  debitAmount: number;
  creditAmount: number;
  showDate: string;
  balance: number;
}

@Component({
  selector: 'app-transaction-report',
  imports: [CommonModule, FormsModule],
  templateUrl: './transaction-report.component.html',
  styleUrl: './transaction-report.component.css'
})
export class TransactionReportComponent {

  fromDate: string = '';
  toDate: string = '';
  paymentType: string = 'ALL';

  reportData: TransactionReport[] = [];
  loading = false;

  constructor(private service: BookingReportService) { }

getReport() {

  this.loading = true;

  const from = this.fromDate || undefined;
  const to = this.toDate || undefined;

  this.service.getTransactionReport(from, to)
    .subscribe({
      next: (res: any[]) => {

        let runningBalance = 0;

        // ✅ Sort NEW → OLD (latest first)
        const sortedData = res.sort((a, b) => {
          const dateA = new Date(a.dateDt || a.showDate).getTime();
          const dateB = new Date(b.dateDt || b.showDate).getTime();
          return dateB - dateA;
        });

        // ✅ Calculate TOP → BOTTOM
        this.reportData = sortedData.map(item => {

          runningBalance += (item.creditAmount || 0);
          runningBalance -= (item.debitAmount || 0);

          return {
            ...item,
            balance: runningBalance
          };
        });

        this.loading = false;
      },

      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
}

exportToExcel(): void {

  if (!this.reportData || this.reportData.length === 0) {
    alert('No data to export');
    return;
  }

  // ✅ Format data for Excel (optional: clean column names)
  const exportData = this.reportData.map(item => ({
    'Ticket ID': item.ticketid,
    'Type': item.type,
    'Date': item.dateDt,
    'Payment Type': item.paymentType,
    'Credit': item.creditAmount,
    'Debit': item.debitAmount,
    'Balance': item.balance
  }));

  // ✅ Convert to worksheet
  const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);

  // ✅ Create workbook
  const workbook: XLSX.WorkBook = {
    Sheets: { 'Report': worksheet },
    SheetNames: ['Report']
  };

  // ✅ Generate Excel file buffer
  const excelBuffer: any = XLSX.write(workbook, {
    bookType: 'xlsx',
    type: 'array'
  });

  // ✅ Save file
  const blob = new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });

  FileSaver.saveAs(blob, 'Transaction_Report.xlsx');
}

}
