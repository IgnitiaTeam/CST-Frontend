import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpecialBookingReqComponent } from './special-booking-req.component';

describe('SpecialBookingReqComponent', () => {
  let component: SpecialBookingReqComponent;
  let fixture: ComponentFixture<SpecialBookingReqComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpecialBookingReqComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpecialBookingReqComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
