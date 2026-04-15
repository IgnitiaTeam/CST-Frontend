import { TestBed } from '@angular/core/testing';

import { PlanetoriumService } from './planetorium.service';

describe('PlanetoriumService', () => {
  let service: PlanetoriumService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PlanetoriumService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
