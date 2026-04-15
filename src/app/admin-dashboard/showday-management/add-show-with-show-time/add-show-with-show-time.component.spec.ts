import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddShowWithShowTimeComponent } from './add-show-with-show-time.component';

describe('AddShowWithShowTimeComponent', () => {
  let component: AddShowWithShowTimeComponent;
  let fixture: ComponentFixture<AddShowWithShowTimeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddShowWithShowTimeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddShowWithShowTimeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
