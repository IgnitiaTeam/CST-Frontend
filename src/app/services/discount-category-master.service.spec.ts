import { TestBed } from '@angular/core/testing';

import { DiscountCategoryMasterService } from './discount-category-master.service';

describe('DiscountCategoryMasterService', () => {
  let service: DiscountCategoryMasterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DiscountCategoryMasterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
