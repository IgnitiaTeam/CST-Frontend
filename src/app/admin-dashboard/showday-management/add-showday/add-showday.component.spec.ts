import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddShowdayComponent } from './add-showday.component';

describe('AddShowdayComponent', () => {
  let component: AddShowdayComponent;
  let fixture: ComponentFixture<AddShowdayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddShowdayComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddShowdayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
