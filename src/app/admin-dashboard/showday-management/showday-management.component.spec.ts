import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShowdayManagementComponent } from './showday-management.component';

describe('ShowdayManagementComponent', () => {
  let component: ShowdayManagementComponent;
  let fixture: ComponentFixture<ShowdayManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShowdayManagementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShowdayManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
