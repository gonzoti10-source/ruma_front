import { TestBed } from '@angular/core/testing';

import { RedClientesServices } from './red-clientes-services';

describe('RedClientesServices', () => {
  let service: RedClientesServices;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RedClientesServices);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
