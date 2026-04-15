import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { PlanetoriumService } from '../../services/planetorium.service';
import { AuditoriumService } from '../../services/auditorium.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-add-adutorium',
    standalone: true,
  imports: [CommonModule, ReactiveFormsModule,FormsModule],
  templateUrl: './add-adutorium.component.html',
  styleUrl: './add-adutorium.component.css'
})
export class AddAdutoriumComponent implements OnInit {

  auditoriumForm!: FormGroup;
	selectedPlanetariumId: number | null = null;
  editIndex: number | null = null; 
  // planetoriums = [
  //   { id: 1, name: 'Planetorium A' },
  //   { id: 2, name: 'Planetorium B' },
  //   { id: 3, name: 'Planetorium C' }
  // ];

   planetoriums: any[] = [];


    // list to store submitted auditoriums
  auditoriumList: any[] = [];
  constructor(private fb: FormBuilder,private snackBar: MatSnackBar,private planetoriumService: PlanetoriumService,private auditoriumService:AuditoriumService) {}

  ngOnInit(): void {
  this.auditoriumForm = this.fb.group({
    planetorium: ['', Validators.required], // <-- disabled here
    name: ['', Validators.required],
    seats: ['', [Validators.required, Validators.min(1)]],
    status: ['', Validators.required]
  });
  this.loadAuditoriums();
  this.loadPlanetoriums();
}

// PlaneTorium Dropdown List Data
loadPlanetoriums() {
  this.planetoriumService.getAllActivePlanetariums().subscribe({
    next: (data) => {
      this.planetoriums = data;

      if (data.length > 0) {
        // Set the default selected value in the form control
        this.auditoriumForm.get('planetorium')?.setValue(data[0].planetariumId);
      }
    },
    error: (err) => console.error('Error loading planetoriums', err)
  });
}

//-----------------End  PlaneTorium Dropdown List Data---------


// Saved Data Auditorium Data
  message: string = '';
  messageType: 'success' | 'error' = 'success';

 onSubmit() {
     if (this.auditoriumForm.valid) {
        const formValue = this.auditoriumForm.getRawValue();
         const payload = {
                planetariumId: formValue.planetorium,
                auditoriumName: formValue.name?.trim(),
                totalSeats: formValue.seats,
                status: formValue.status === 'ACTIVE' ? 'A' : 'I'
           };

    this.auditoriumService.addAuditorium(payload).subscribe({
      next: res => {

        this.snackBar.open('Auditorium saved successfully!', 'Close', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'bottom',
          panelClass: ['success-snackbar']
        });

        this.auditoriumForm.reset();
        this.loadAuditoriums();
      },
      error: err => {
        this.snackBar.open('Failed to add auditorium. Please try again.', 'Close', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });

        console.error('Save failed', err);
      }
    });

         } else {
              this.message = 'All fields are mandatory!';
             this.messageType = 'error';
            this.auditoriumForm.markAllAsTouched();
            this.snackBar.open('Please fill all required fields before submitting.', 'Close', {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'bottom',
             panelClass: ['error-snackbar']
         });
     }
}


//-----------------End  Saved Data Auditorium Data---------


// Show Auditoriums  Save data----------------
loadAuditoriums() {
  this.auditoriumService.getAuditoriums().subscribe({
    next: (data: any[]) => {
      // Backend already returns planetarium name as 'name'
      // We can just rename it to planetariumName for UI clarity
      this.auditoriumList = data.map(aud => ({
        ...aud,
        planetariumName: aud.name // optional, for consistent naming in UI
      }));
    },
    error: (err) => console.error('Error loading auditoriums', err)
  });
}


//-----------------End  Show Auditoriums  Save data---------


//---------Edit Auditoriums Status 
  editStatus(aud: any) {
  if (!confirm('Are you sure you want to Change Status?')) {
    return;
  }
  // Just toggle status manually if needed
  aud.status = aud.status === 'A' ? 'I' : 'A';

  // Or call backend to save the change
  this.onStatusChange(aud);
}

onStatusChange(aud: any) {
  const payload = {
    auditoriumId: aud.auditoriumId,
    status: aud.status
  };

  this.auditoriumService.updateAuditoriumStatus(payload).subscribe({
    next: res => {
      console.log('Status updated', res);
      this.message = 'Status updated successfully!';
      this.messageType = 'success';
    },
    error: err => {
      console.error('Failed to update status', err);
      this.message = 'Failed to update status.';
      this.messageType = 'error';
    }
  });
}

//-----------------End  Edit Auditoriums Status ---------




   editAuditorium(index: number) {
    this.editIndex = index;
    const aud = this.auditoriumList[index];

    this.auditoriumForm.patchValue({
      planetorium: this.planetoriums.find(p => p.name === aud.planetoriumName)?.id,
      name: aud.name,
      seats: aud.seats,
      status: aud.status
    });
  }

  deleteAuditorium(index: number) {
    this.auditoriumList.splice(index, 1);
    if (this.editIndex === index) {
      this.auditoriumForm.reset();
      this.editIndex = null;
    }
  }


}
