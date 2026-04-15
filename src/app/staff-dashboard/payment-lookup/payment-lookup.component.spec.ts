import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentLookupComponent } from './payment-lookup.component';

describe('PaymentLookupComponent', () => {
  let component: PaymentLookupComponent;
  let fixture: ComponentFixture<PaymentLookupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentLookupComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentLookupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
