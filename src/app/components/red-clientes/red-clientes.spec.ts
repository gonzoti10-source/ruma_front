import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RedClientes } from './red-clientes';

describe('RedClientes', () => {
  let component: RedClientes;
  let fixture: ComponentFixture<RedClientes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RedClientes],
    }).compileComponents();

    fixture = TestBed.createComponent(RedClientes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
