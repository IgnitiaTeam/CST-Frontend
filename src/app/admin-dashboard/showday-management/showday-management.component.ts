import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ManageShowTimeService } from '../../services/manage-show-time.service';
import { FormsModule, NgForm } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { PlanetoriumService } from '../../services/planetorium.service';
import { AuditoriumService } from '../../services/auditorium.service';
import { ShowMasterTimeService } from '../../services/show-master-time.service';
import { CommonService } from '../../services/common.service';

interface Show {
  showId: number | null;
  auditoriumId: number | null;
  showName: string;
  showCategory: string;
  durationMinutes: number | null;
  showLanguage: string;
  showType: string;
  description: string;
  status: 'Active' | 'Inactive';
  showWithStartTimeAndWeekDaysDTO: ShowWithStartTimeAndWeekDaysDTO[];
}

export interface ShowWithStartTimeAndWeekDaysDTO {
  startTimeId: number | null;
  weekDayId: number | null;
  status: 'Active' | 'Inactive';
}
@Component({
  selector: 'app-showday-management',
  standalone: true, // If your component is standalone
  imports: [CommonModule, FormsModule, NgxPaginationModule],
  templateUrl: './showday-management.component.html',
  styleUrl: './showday-management.component.css'
})
export class ShowdayManagementComponent {
  // Array of shows
  shows: Show[] = [];
  selectedShow: any = null;
  isShowDetail = false;
  showWeekAndTimeDetails: any[] = [];
  allTimes: { id: number; showTime: string }[] = [];
  weekDays: any[] = [];
  selectedDays: number[] = [];
  showTimes: any[] = [];
  category: any[] = [];
  dimension: any[] = [];
  language: any[] = [];
  selectedPlanetariumId: number | null = null;
  selectedAuditoriumId: number | null = null;

  isEditMode = false;
  editingShowId: number | null = null;
  p = 1;
  planetariums: any[] = [];
  auditoriums: any[] = [];
  show: {
    auditoriumId: number | null;
    showId: number | null;
    showName: string;
    showCategory: string;
    description: string;
    durationMinutes: number | null;
    showType: string;
    showLanguage: string;
    status: string;
    showWithStartTimeAndWeekDaysDTO: ShowWithStartTimeAndWeekDaysDTO[];
  } = {
      auditoriumId: null,
      showId: null,
      showName: '',
      showCategory: '',
      description: '',
      durationMinutes: null,
      showType: '',
      showLanguage: '',
      status: '',
      showWithStartTimeAndWeekDaysDTO: []
    };

  constructor(private showService: ManageShowTimeService,
    private showMasterTime: ShowMasterTimeService,
    private planetoriumService: PlanetoriumService,
    private auditoriumService: AuditoriumService,
    private commonService: CommonService) { }


  ngOnInit() {
    this.loadPlanetariums();
    this.loadShowTimes();
    this.loadShowStartTimes();
    this.loadWeekdays();
    this.loadShowCategory();
    this.loadShowDimnesion();
    this.loadShowLanguage();
    // this.loadAllTimes();

  }

  loadShowTimes() {
    this.showService.getAllShows().subscribe(data => {
      this.shows = data.map(show => ({
        ...show,
        status: show.status === 'A' ? 'Active'
          : show.status === 'I' ? 'Inactive'
            : show.status
      }));
    });
  }

  /// DropDown Value Loads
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

  onPlanetariumChange() {
    this.loadAuditoriums();

  }

  loadAuditoriums() {
    if (this.selectedPlanetariumId != null) {
      this.auditoriumService.getAuditoriumsByPlanetariumActive(this.selectedPlanetariumId)
        .subscribe(res => this.auditoriums = res);
    } else {
      this.auditoriums = [];
    }
  }

loadShowCategory() {
  this.commonService.getShowCategories().subscribe({
    next: data => {
      this.category = data;

      // ✅ Set first value as selected
      if (this.category.length > 0) {
        this.show.showCategory = this.category[0].type;
      }
    },
    error: err => console.error('Error loading show category', err)
  });
}
loadShowLanguage() {
  this.commonService.getShowLanguage().subscribe({
    next: data => {
      this.language = data;
           // ✅ Set first value as selected
      if (this.language.length > 0) {
        this.show.showLanguage = this.language[0].type;
      }
    },
    error: err => console.error('Error loading show language', err)
  });
}
loadShowDimnesion() {
  this.commonService.getShowDimnesion().subscribe({
    next: data => {
      this.dimension = data;
              // ✅ Set first value as selected
      if (this.dimension.length > 0) {
        this.show.showType = this.dimension[0].type;
      }
    },
    error: err => console.error('Error loading show Dimensin', err)
  });
}

  loadShowStartTimes() {
    this.showMasterTime.getActiveShows().subscribe({
      next: data => {
        this.showTimes = data;
      },
      error: err => console.error('Error loading show times', err)
    });
  }


  loadWeekdays() {

    this.commonService.getWeekdays().subscribe({
      next: (data) => {
        this.weekDays = data;
      },
      error: (err) => {
        console.error('Load failed', err);
      }
    });
  }







  deleteStartTime(id: number) {
    console.log('Deleting show time with id:', id);
    this.showTimes = this.showTimes.filter(st => st.id !== id);
  }

  toggleDay(showTime: any, dayId: number, event: Event): void {
    if (!showTime.selectedDays) {
      showTime.selectedDays = [];
    }

    const checkbox = event.target as HTMLInputElement;

    if (checkbox.checked) {
      showTime.selectedDays.push(dayId);
    } else {
      // Specify the type of id in the filter
      showTime.selectedDays = showTime.selectedDays.filter((id: number) => id !== dayId);
    }

    console.log(`Selected days for showTime ${showTime.id}:`, showTime.selectedDays);
  }

  close() {
    this.isShowDetail = false;
  }




  saveShow() {
    if (this.isEditMode) {
      this.updateShow();
    } else {
      this.createShow();
    }
  }


  createShow() {
    // 1️⃣ Validate required fields
    if (!this.validateFields()) return;

    // 2️⃣ Assign selected auditorium
    this.show.auditoriumId = this.selectedAuditoriumId;

    // 3️⃣ Initialize showWithStartTimeAndWeekDays array
    this.show.showWithStartTimeAndWeekDaysDTO = [];

    // 4️⃣ Loop through each showTime and selectedDays
    this.showTimes.forEach((st, index) => {
      st.selectedDays.forEach((dayId: number) => {
        this.show.showWithStartTimeAndWeekDaysDTO!.push({
          startTimeId: index + 1, // You can replace with actual startTimeId if available
          weekDayId: dayId,
          status: 'Active' // or use some dynamic status if needed
        });
      });
    });

    // 5️⃣ Map show.status to backend format ('A' | 'I')
    const payload: Show = {
      ...this.show,
      status: this.show.status === 'Active' ? 'Active' : 'Inactive'
    };

    console.log('Saving Show payload:', payload);

    // 6️⃣ Call the service to save
     this.showService.saveShow(payload).subscribe({
    next: (response: Show) => {
      console.log('Show saved successfully:', response);
      alert('Show saved successfully!');
      this.resetForm();
      this.loadShowTimes();
    },
    error: (error) => {
      console.error('Error saving show:', error);

      if (error.status === 409) {
        alert(error.error); // <<< SHOW CONFLICT MESSAGE
      } else {
        alert('Failed to save show. Please try again.');
      }
    }
  });
  }



  updateShow() {
    // 1️⃣ Validate required fields
    if (!this.validateFields()) return;

    // 2️⃣ Assign selected auditorium
    this.show.auditoriumId = this.selectedAuditoriumId;

    // 3️⃣ Initialize showWithStartTimeAndWeekDays array
    this.show.showWithStartTimeAndWeekDaysDTO = [];

    // 4️⃣ Loop through each showTime and selectedDays (same as createShow)
    this.showTimes.forEach((st, index) => {
      st.selectedDays.forEach((dayId: number) => {
        this.show.showWithStartTimeAndWeekDaysDTO!.push({
          startTimeId: st.startTimeId || index + 1, // preserve existing startTimeId if available
          weekDayId: dayId,
          status: 'Active' // or map dynamically if needed
        });
      });
    });

    // 5️⃣ Map status to backend format ('A' | 'I')
    const payload: Show = {
      ...this.show,
      status: this.show.status === 'Active' ? 'Active' : 'Inactive'
    };

    console.log('Updating Show payload:', payload);

    // 6️⃣ Call service to update
    this.showService.updateShow(this.editingShowId!, payload).subscribe({
      next: () => {
        console.log('Show updated successfully:');
        alert('Show updated successfully!');

        // Reset form and reload data
        this.resetForm();
        this.loadShowTimes();
        //this.loadAllTimes();

        // Reset edit mode
        this.isEditMode = false;
        this.editingShowId = null;
      },
      error: (error) => {
        console.error('Error updating show:', error);
        alert('Failed to update show. Please try again.');
      }
    });
  }

  resetForm() {
    window.location.reload();
    this.isEditMode = false;
    this.loadPlanetariums();
    // this.selectedPlanetariumId = null;
    this.selectedAuditoriumId = null;
    this.show = {
      auditoriumId: null,
      showId: null,
      showName: '',
      showCategory: '',
      description: '',
      durationMinutes: null,
      showType: '',
      showLanguage: '',
      status: '',
      showWithStartTimeAndWeekDaysDTO: []
    }
  }






  deleteTime(id: number) {
    console.log('Deleting show time with id:', id);
    this.showTimes = this.showTimes.filter(st => st.id !== id);
  }

  deleteShow(id: number) {
    if (!confirm('Are you sure you want to delete this show?')) {
      return;
    }

    this.showService.deleteShow(id).subscribe({
      next: () => {
        // Remove from UI without reloading
        this.shows = this.shows.filter(show => show.showId !== id);
      },
      error: err => console.error(err)
    });
  }



  // Toggle status Active/Inactive
  toggleStatus(show: Show) {
    show.status = show.status === 'Active' ? 'Inactive' : 'Active';
  }



  validateFields(): boolean {
    if (!this.selectedPlanetariumId) {
      alert('Please select a Planetarium!');
      return false;
    }

    if (!this.selectedAuditoriumId) {
      alert('Please select an Auditorium!');
      return false;
    }

    if (!this.show.showName) {
      alert('Please enter Show Title!');
      return false;
    }

    if (!this.show.durationMinutes) {
      alert('Please enter Duration!');
      return false;
    }

    if (!this.show.showCategory) {
      alert('Please select Category!');
      return false;
    }

    if (!this.show.showLanguage) {
      alert('Please select Language!');
      return false;
    }

    if (!this.show.showType) {
      alert('Please select Type!');
      return false;
    }

    if (!this.show.status) {
      alert('Please select Status!');
      return false;
    }

    if (!this.show.description) {
      alert('Please enter Description!');
      return false;
    }

    return true; // All fields are valid
  }


  showDetails(show: any) {
    this.selectedShow = show;
    this.isShowDetail = false;
    this.showService.showWeekAndTimeDetails(show.showId).subscribe({
      next: (data: any) => {
        this.showWeekAndTimeDetails = data;
        console.log('Show Fee Details:', this.showWeekAndTimeDetails);
        //this.hasFeeDetails = data && data.length > 0;
        if (data.length > 0) {
          this.isShowDetail = true;
        }
      },
      error: (err) => {
        this.isShowDetail = false;
        console.error('Error loading show times', err);
      }
    });
  }

  //Edit Code

  // editShow(show: any) {
  //   this.isEditMode = true;
  //   this.editingShowId = show.showId;
  //   let statusCode = '';
  //   if (show.status === 'Active') statusCode = 'A';
  //   else if (show.status === 'Inactive') statusCode = 'I';
  //   // copy data into form object
  //   // Set the selectedAuditoriumId to the selected show’s auditoriumId
  //   this.selectedAuditoriumId = show.auditoriumId;  // This will set the dropdown value correctly

  //   this.show = {
  //     auditoriumId: show.auditoriumId,
  //     showId: show.showId,
  //     showName: show.showName,
  //     durationMinutes: show.durationMinutes,
  //     description: show.description,
  //     showType: show.showType,
  //     showLanguage: show.showLanguage,
  //     showCategory: show.showCategory,
  //     status: statusCode,
  //       showWithStartTimeAndWeekDaysDTO:  show.showWithStartTimeAndWeekDaysDTO
  //   };

  // }

  loadAllTimes() {
    if (this.show.showId !== null && this.show.showId !== undefined) {
      this.showMasterTime.getAllStartTimes(this.show.showId).subscribe({
        next: (data) => {
          this.allTimes = data;
          console.log('---this.allTimes---', this.allTimes);
        },
        error: err => console.error('Error loading all start times', err)
      });
    } else {
      console.warn('showId is null, cannot load times.');
    }
  }



  editShow(show: Show) {
  this.isEditMode = true;
  this.editingShowId = show.showId;

  // Load basic show info
  this.selectedAuditoriumId = show.auditoriumId;
  this.show = {
    ...show,
    showWithStartTimeAndWeekDaysDTO: []
  };

  // 1️⃣ Clear previous selections
  this.showTimes.forEach(st => st.selectedDays = []);

  // 2️⃣ Pre-select days for corresponding startTimeId
  show.showWithStartTimeAndWeekDaysDTO.forEach(mapping => {
    const st = this.showTimes.find(t => t.id === mapping.startTimeId);
    if (st) {
      if (!st.selectedDays) st.selectedDays = [];
      st.selectedDays.push(mapping.weekDayId);
    }
  });

  console.log("Loaded ShowTimes with selected days:", this.showTimes);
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
