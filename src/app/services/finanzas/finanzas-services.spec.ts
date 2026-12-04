import { TestBed } from '@angular/core/testing';

import { FinanzasServices } from './finanzas-services';

describe('FinanzasServices', () => {
  let service: FinanzasServices;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FinanzasServices);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
