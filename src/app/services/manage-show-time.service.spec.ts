import { TestBed } from '@angular/core/testing';

import { ManageShowTimeService } from './manage-show-time.service';

describe('ManageShowTimeService', () => {
  let service: ManageShowTimeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ManageShowTimeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
