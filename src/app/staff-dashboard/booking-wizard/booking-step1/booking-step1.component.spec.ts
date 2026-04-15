import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingStep1Component } from './booking-step1.component';

describe('BookingStep1Component', () => {
  let component: BookingStep1Component;
  let fixture: ComponentFixture<BookingStep1Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingStep1Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingStep1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
