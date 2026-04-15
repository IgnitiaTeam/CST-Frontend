import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TickectComponent } from './tickect.component';

describe('TickectComponent', () => {
  let component: TickectComponent;
  let fixture: ComponentFixture<TickectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TickectComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TickectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
