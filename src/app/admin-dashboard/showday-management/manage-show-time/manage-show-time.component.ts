import { CommonModule, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ManageShowTimeService } from '../../../services/manage-show-time.service';
import { ShowTimeDTO } from '../../../models/show-time.dto';
import { NgxPaginationModule } from 'ngx-pagination';
import { PlanetoriumService } from '../../../services/planetorium.service';
import { AuditoriumService } from '../../../services/auditorium.service';
import { ShowMasterTimeService } from '../../../services/show-master-time.service';

@Component({
  selector: 'app-manage-show-time',
  imports: [CommonModule, FormsModule, NgIf, NgxPaginationModule],
  templateUrl: './manage-show-time.component.html',
  styleUrl: './manage-show-time.component.css'
})
export class ManageShowTimeComponent {

  // ----------------------------
  // Filters & selected IDs
  // ----------------------------
  fromDate: string | null = null;
  toDate: string | null = null;
  selectedPlanetariumId: number | null = null;
  selectedAuditoriumId: number | null = null;
  showTimesList: any[] = [];
  today: string = '';
  selectedShow: any = null;   
  // ----------------------------
  // Dropdown / data lists
  // ----------------------------
  planetariums: any[] = [];
  auditoriums: any[] = [];
  saveshows: any[] = [];
  shows: any[] = [];
  p = 1;
  showTimes: ShowTimeDTO[] = [];

showFeeDetails: any[] = [];
hasFeeDetails: boolean = false;

  // ----------------------------
  // Form model
  // ----------------------------
  showTime: {
    planetariumId: number | null;
    auditoriumId: number | null;
    showId: number | null;
    maxSeats: number | null;
    showDate: string;
    startTime: string;
    endTime: string;
    status: string;
  } = {
      planetariumId: null,
      auditoriumId: null,
      showId: null,
      maxSeats: null,
      showDate: '',
      startTime: '',
      endTime: '',
      status: ''
    };

  isMultipleAddShow = true;

  // showOptions = [
  //   { name: 'Mysteries of the Solar System', value: 'Mysteries of the Solar System' },
  //   { name: 'Journey to the Stars', value: 'Journey to the Stars' },
  //   { name: 'Under the Ocean', value: 'Under the Ocean' },
  //   { name: 'Dinosaur Adventure', value: 'Dinosaur Adventure' }
  // ];

  constructor(private showService: ManageShowTimeService, private showMasterTime: ShowMasterTimeService, private planetoriumService: PlanetoriumService, private auditoriumService: AuditoriumService) { }

  // ----------------------------
  // Lifecycle
  // ----------------------------
  ngOnInit() {
    // const currentDate = new Date();

    // // Today
    // this.today = this.formatDate(currentDate);

    // // From Date = Today
    // this.fromDate = this.today;

    // // To Date = Tomorrow
    // const tomorrow = new Date();
    // tomorrow.setDate(currentDate.getDate() + 1);
    // this.toDate = this.formatDate(tomorrow);

     this.loadLastShowDate();

    this.loadPlanetariums();
    this.loadShowTimes();
    this.loadSaveDropShows();
    this.loadShowTimesList();
  }
  //Get last Show Date
  loadLastShowDate() {
    this.showService.getLastShowDate().subscribe({
      next: (data: string) => {
        // data is a string like "2026-03-09"
        console.log('Last show date from DB:', data);

        // Set From Date
        this.fromDate = data;
        this.today = this.fromDate;
        // Set To Date as next day
        const nextDate = new Date(data);
        nextDate.setDate(nextDate.getDate() + 1);
        this.toDate = nextDate.toISOString().split('T')[0];

      },
      error: (err) => console.error('Error loading last show date', err)
    });
  }


  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  loadShowTimesList() {
    this.showMasterTime.getActiveShows().subscribe({
      next: data => {
        this.showTimesList = data.map(st => ({
          ...st,
          // map showTime to startTime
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




  // ----------------------------
  // Load dropdown data
  // ----------------------------
  loadPlanetariums() {
    this.planetoriumService.getAllActivePlanetariums().subscribe({
      next: data => {
        this.planetariums = data;
        if (data.length > 0) {
          this.selectedPlanetariumId = data[0].planetariumId;
          this.onPlanetariumChange();
        }
      },
      error: err => console.error('Error loading planetariums', err)
    });
  }

  loadSaveDropShows() {
    this.showService.getAllShows().subscribe({
      next: data => this.saveshows = data,
      error: err => console.error(err)
    });
  }

  loadAuditoriums() {
    if (this.selectedPlanetariumId != null) {
      this.auditoriumService.getAuditoriumsByPlanetariumActive(this.selectedPlanetariumId)
        .subscribe(res => this.auditoriums = res);
    } else {
      this.auditoriums = [];
    }
  }

  onAuditoriumChange(event: Event) {
    const auditoriumId = +(event.target as HTMLSelectElement).value;
    const selectedAud = this.auditoriums.find(a => a.auditoriumId == auditoriumId);
    if (selectedAud) {
      this.showTime.maxSeats = selectedAud.totalSeats;
    } else {
      this.showTime.maxSeats = null;
    }
  }


  loadShows() {
    if (!this.fromDate || !this.toDate || !this.selectedPlanetariumId || !this.selectedAuditoriumId) {
      return;
    }

    // TypeScript now knows these are strings
    const fromDate = this.fromDate;
    const toDate = this.toDate;
    const selectedAuditoriumId = this.selectedAuditoriumId

    this.showService
      .checkSchedule(fromDate, toDate, this.selectedAuditoriumId)
      .subscribe({
        next: (exists: boolean) => {
          if (exists) {
            alert("Already data exists for the selected date range");
            this.shows = [];
          } else {
            this.showService
              .getShows(fromDate, toDate, selectedAuditoriumId)
              .subscribe({
                next: data => this.shows = data,
                error: err => console.error('Error loading shows', err)
              });
          }
        },
        error: err => console.error('Error checking schedule', err)
      });
  }

  // loadShows() {
  //   if (!this.fromDate || !this.toDate || !this.selectedPlanetariumId || !this.selectedAuditoriumId) return;

  //   this.showService.getShows(this.fromDate, this.toDate,this.selectedAuditoriumId).subscribe({
  //     next: data => this.shows = data,
  //     error: err => console.error('Error loading shows', err)
  //   });
  // }

  loadShowTimes() {
    this.showService.getShowTimes().subscribe({
      next: data => {
        this.showTimes = data.map(st => ({
          ...st,
          status: st.status?.trim().replace(/'/g, '')  // ensure no quotes or spaces
        }));
      },
      error: err => console.error('Error loading show times', err)
    });
  }



  // ----------------------------
  // Filter & change events
  // ----------------------------
  onPlanetariumChange() {
    this.loadAuditoriums();
    this.onFilterChange();
  }

  onFilterChange() {
    this.loadShows();
  }

  // ----------------------------
  // Add / remove rows or toggle views
  // ----------------------------
  addSingleShow() {
    this.isMultipleAddShow = false;
  }

  addMultiShow() {
    this.isMultipleAddShow = true;
  }

  addRow() {
    this.shows.push({
      name: '',
      value: '',
      type: '',
      category: '',
      language: '',
      date: '',
      time: '',
      seats: 0,
      status: 'Active'
    });
  }

  removeRow(index: number) {
    if (confirm('Are you sure you want to remove this row?')) {
      this.shows.splice(index, 1);
    }
  }

  // ----------------------------
  // Form handling
  // ----------------------------
  saveShowTime() {
    this.showTime.planetariumId = this.selectedPlanetariumId;
    this.showTime.auditoriumId = this.selectedAuditoriumId;

    // First, check if the show time already exists
    this.showService.checkShowTimeExists(
      this.showTime.showDate,
      this.showTime.startTime,
      this.showTime.showId!,
      this.showTime.auditoriumId!
    ).subscribe({
      next: (exists: boolean) => {
        if (exists) {
          // 🔴 Already exists → show message and do not save
          alert("A show with this date, time, auditorium, and show already exists!");
        } else {
          // 🟢 Does not exist → proceed to save
          this.showService.saveShowTime(this.showTime).subscribe({
            next: response => {
              console.log('Saved successfully:', response);
              alert('Show time saved successfully!');
              this.resetForm();
              this.loadShowTimes();
            },
            error: error => {
              console.error('Error saving show time:', error);
              alert('Failed to save show time. Please try again.');
            }
          });
        }
      },
      error: err => {
        console.error('Error checking show time:', err);
        alert('Error checking show time. Please try again.');
      }
    });
  }

  resetForm() {
    window.location.reload();
    this.loadLastShowDate();
    this.selectedPlanetariumId = null;
    this.selectedAuditoriumId = null;
    this.showTime = {
      planetariumId: null,
      auditoriumId: null,
      showId: null,
      maxSeats: null,
      showDate: '',
      startTime: '',
      endTime: '',
      status: ''
    };
  }

close(){
  this.hasFeeDetails = false;
}



feeStatus(show: any) {


this.selectedShow = show;
   this.hasFeeDetails = false;
  this.showService.getShowFeeDetails(show.showTimeId).subscribe({
    next: (data: any) => {
      this.showFeeDetails = data;
      console.log('Show Fee Details:', this.showFeeDetails);
      if(data.length>0){
        this.hasFeeDetails = true;
      }
       
    },
    error: (err) => {
       this.hasFeeDetails = false;
      console.error('Error loading show times', err);
    }
  });
}

  //---------Update Status On Row------------

  updateStatus(show: any) {
    // Make sure status is exactly 'A' or 'C'
    const status = show.status?.trim().replace(/'/g, '');


    this.showService.updateShowStatus(show.showTimeId, status).subscribe({
      next: (res) => {
        console.log(`Status updated for showId ${show.showTimeId}`, res);
        alert('Status updated successfully!');
        this.loadShowTimes();
      },
      error: (err) => {
        console.error('Error updating status', err);
        alert('Failed to update status. Please try again.');
        this.loadShowTimes();
      }
    });
  }
  ////// ---------------End ----------------
  saveShowList() {

    if (!this.selectedPlanetariumId || !this.selectedAuditoriumId) {
      alert('Please select Planetarium and Auditorium');
      return;
    }

    // Convert table rows into payload list
    const payload = this.shows.map(show => ({
      planetariumId: this.selectedPlanetariumId,
      auditoriumId: this.selectedAuditoriumId,
      showId: show.showId,          // IMPORTANT: must exist in row data
      showDate: show.showDate,
      startTime: show.startTime,
       endTime: show.endTime,
      maxSeats: show.noOfSeat,
      showType:show.showType,
      status: show.status           // 'A' or 'C'
    }));

    console.log('Saving show list:', payload);

    this.showService.saveShowTimeList(payload).subscribe({
      next: () => {
        alert('Show times saved successfully!');
        this.loadShowTimes();
        this.resetForm();
      },
      error: err => {
        if (err.status === 409) {
          alert(err.error.message); // Show date already exists
        } else {
          alert('Failed to save show times');
        }
      }
    });
  }

  currentPage = 1;
  pageSize = 5;

  get paginatedShowTimes() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.showTimes.slice(start, start + this.pageSize);
  }

  get totalPages() {
    return Math.ceil(this.showTimes.length / this.pageSize);
  }


}
