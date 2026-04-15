import { TestBed } from '@angular/core/testing';

import { BookingTicketServiceService } from './booking-ticket-service.service';

describe('BookingTicketServiceService', () => {
  let service: BookingTicketServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookingTicketServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
