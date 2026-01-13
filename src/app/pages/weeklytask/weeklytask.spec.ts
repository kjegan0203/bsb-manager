import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Weeklytask } from './weeklytask';

describe('Weeklytask', () => {
  let component: Weeklytask;
  let fixture: ComponentFixture<Weeklytask>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Weeklytask]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Weeklytask);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
