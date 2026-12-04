import { TestBed } from '@angular/core/testing';

import { GestionRentaServices } from './gestion-renta-services';

describe('GestionRentaServices', () => {
  let service: GestionRentaServices;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GestionRentaServices);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
