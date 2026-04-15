import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpecialBookingReqStaffComponent } from './special-booking-req-staff.component';

describe('SpecialBookingReqStaffComponent', () => {
  let component: SpecialBookingReqStaffComponent;
  let fixture: ComponentFixture<SpecialBookingReqStaffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpecialBookingReqStaffComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpecialBookingReqStaffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
