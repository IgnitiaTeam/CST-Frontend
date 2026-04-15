import { TestBed } from '@angular/core/testing';

import { BookingCategorMasterService } from './booking-categor-master.service';

describe('BookingCategorMasterService', () => {
  let service: BookingCategorMasterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookingCategorMasterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
