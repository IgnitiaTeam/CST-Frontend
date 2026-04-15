import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ShowMasterTimeService } from '../../services/show-master-time.service';

interface ShowSchedule {
  id?: number;   
  showTime: string;
  status: string;
}
@Component({
  selector: 'app-show-time-master',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule,FormsModule],
  templateUrl: './show-time-master.component.html',
  styleUrl: './show-time-master.component.css'
})
export class ShowTimeMasterComponent {
  showForm: FormGroup;
  showList: ShowSchedule[] = [];

  constructor(private fb: FormBuilder,private showService: ShowMasterTimeService) 
  {
     this.showForm = this.fb.group({
      showTime: ['', Validators.required],
      status: ['', Validators.required]
    });
  }
    ngOnInit() {
    this.loadShows(); // load list when component loads
  }

  // Add new schedule
submit() {
  if (this.showForm.valid) {
    this.showService.addShow(this.showForm.value).subscribe({
      next: res => {
        alert('Show time saved successfully!');  // ✅ manual message
        this.showList.push(res);
        this.showForm.reset();
      },
      error: err => {
        alert(err.error || 'Duplicate time!');
      }
    });
  }
}


  loadShows() {
    this.showService.getShows().subscribe({
      next: (res) => {
        this.showList = res;
      },
      error: (err) => {
        
        console.error('Failed to load show list', err);
      }
    });
  }

  // Update the status of a row
 updateStatus(i: number, newStatus: string) {
  const item = this.showList[i];
  this.showService.updateStatus(item.id!, newStatus).subscribe({
    next: updated => {
      this.showList[i].status = updated.status;
      alert('Status updated successfully!');
    },
    error: err => {
      console.error('Failed to update status', err);
      alert('Failed to update status');
    }
  });
}

formatTime(time: string): string {
  const [hour, minute] = time.split(':');
  const date = new Date();
  date.setHours(+hour, +minute);

  return date
    .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
    .toUpperCase();   // 👈 THIS LINE
}

}
