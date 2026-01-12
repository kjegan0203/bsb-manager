import { TestBed } from '@angular/core/testing';

import { Scrum } from './scrum';

describe('Scrum', () => {
  let service: Scrum;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Scrum);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
