import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FullBookingComponent } from './full-booking.component';

describe('FullBookingComponent', () => {
  let component: FullBookingComponent;
  let fixture: ComponentFixture<FullBookingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FullBookingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FullBookingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
