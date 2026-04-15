import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DailyBookingReportComponent } from './daily-booking-report.component';

describe('DailyBookingReportComponent', () => {
  let component: DailyBookingReportComponent;
  let fixture: ComponentFixture<DailyBookingReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DailyBookingReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DailyBookingReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
