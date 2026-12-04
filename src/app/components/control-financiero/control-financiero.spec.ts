import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ControlFinanciero } from './control-financiero';

describe('ControlFinanciero', () => {
  let component: ControlFinanciero;
  let fixture: ComponentFixture<ControlFinanciero>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ControlFinanciero],
    }).compileComponents();

    fixture = TestBed.createComponent(ControlFinanciero);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
