import { TestBed } from '@angular/core/testing';

import { BookingHttpService } from './booking-http-service';

describe('BookingHttpService', () => {
  let service: BookingHttpService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookingHttpService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
