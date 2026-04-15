import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShowTimeMasterComponent } from './show-time-master.component';

describe('ShowTimeMasterComponent', () => {
  let component: ShowTimeMasterComponent;
  let fixture: ComponentFixture<ShowTimeMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShowTimeMasterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShowTimeMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
