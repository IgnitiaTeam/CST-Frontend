import { TestBed } from '@angular/core/testing';

import { ShowMasterTimeService } from './show-master-time.service';

describe('ShowMasterTimeService', () => {
  let service: ShowMasterTimeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ShowMasterTimeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
