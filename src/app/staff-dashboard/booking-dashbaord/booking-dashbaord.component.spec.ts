import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingDashbaordComponent } from './booking-dashbaord.component';

describe('BookingDashbaordComponent', () => {
  let component: BookingDashbaordComponent;
  let fixture: ComponentFixture<BookingDashbaordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingDashbaordComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingDashbaordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
