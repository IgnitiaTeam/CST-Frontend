import { TestBed } from '@angular/core/testing';

import { ShowWithTimeServiceService } from './show-with-time-service.service';

describe('ShowWithTimeServiceService', () => {
  let service: ShowWithTimeServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ShowWithTimeServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
