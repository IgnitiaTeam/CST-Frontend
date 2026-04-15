import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingCategoryMasterComponent } from './booking-category-master.component';

describe('BookingCategoryMasterComponent', () => {
  let component: BookingCategoryMasterComponent;
  let fixture: ComponentFixture<BookingCategoryMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingCategoryMasterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingCategoryMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
