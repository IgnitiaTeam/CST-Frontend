import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageShowTimeComponent } from './manage-show-time.component';

describe('ManageShowTimeComponent', () => {
  let component: ManageShowTimeComponent;
  let fixture: ComponentFixture<ManageShowTimeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageShowTimeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageShowTimeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
