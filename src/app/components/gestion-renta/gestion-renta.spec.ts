import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GestionRenta } from './gestion-renta';

describe('GestionRenta', () => {
  let component: GestionRenta;
  let fixture: ComponentFixture<GestionRenta>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GestionRenta],
    }).compileComponents();

    fixture = TestBed.createComponent(GestionRenta);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
