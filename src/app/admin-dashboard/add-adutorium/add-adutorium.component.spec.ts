import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddAdutoriumComponent } from './add-adutorium.component';

describe('AddAdutoriumComponent', () => {
  let component: AddAdutoriumComponent;
  let fixture: ComponentFixture<AddAdutoriumComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddAdutoriumComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddAdutoriumComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
