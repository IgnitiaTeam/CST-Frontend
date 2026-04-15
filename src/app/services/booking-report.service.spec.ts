import { TestBed } from '@angular/core/testing';

import { BookingReportService } from './booking-report.service';

describe('BookingReportService', () => {
  let service: BookingReportService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookingReportService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
