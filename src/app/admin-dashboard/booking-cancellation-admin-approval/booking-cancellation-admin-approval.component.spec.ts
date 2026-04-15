import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingCancellationAdminApprovalComponent } from './booking-cancellation-admin-approval.component';

describe('BookingCancellationAdminApprovalComponent', () => {
  let component: BookingCancellationAdminApprovalComponent;
  let fixture: ComponentFixture<BookingCancellationAdminApprovalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingCancellationAdminApprovalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingCancellationAdminApprovalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
