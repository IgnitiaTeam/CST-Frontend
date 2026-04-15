import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddFeeMasterComponent } from './add-fee-master.component';

describe('AddFeeMasterComponent', () => {
  let component: AddFeeMasterComponent;
  let fixture: ComponentFixture<AddFeeMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddFeeMasterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddFeeMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
