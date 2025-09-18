import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Booking } from '../model/Booking';
import { BookingResponse } from '../model/BookingResponse';

export interface BookingRequestDto {
  username: string;
  phoneNo: string;
  email: string;
  date: string;
  time: string;
  tableNo: number;
  guestCount?: number;
  specialRequests?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BookingHttpService {
  private readonly baseUrl = 'http://localhost:8080/api/v1';

  constructor(private http: HttpClient) {}

  // Create booking via HTTP (this will trigger WebSocket notifications)
  createBooking(bookingRequest: BookingRequestDto): Observable<BookingResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.post<BookingResponse>(`${this.baseUrl}/book`, bookingRequest, { headers });
  }

  // Get all bookings
  getAllBookings(page: number = 0, size: number = 10): Observable<any> {
    return this.http.get(`${this.baseUrl}/admin/getAllBookingStatusPending?page=${page}&size=${size}`);
  }

  // Get pending bookings
  getPendingBookings(page: number = 0, size: number = 10): Observable<any> {
    return this.http.get(`${this.baseUrl}/admin/getAllBookingStatusPending?page=${page}&size=${size}`);
  }

  // Update booking status
  updateBookingStatus(bookingId: number, status: string): Observable<any> {
    const requestBody = {
      bookingId: bookingId,
      status: status
    };
    return this.http.post(`${this.baseUrl}/admin/manage-booking`, requestBody);
  }

  // Get notifications
  getNotifications(): Observable<any> {
    return this.http.get(`${this.baseUrl}/notification/getAllByPeriod`);
  }

  // Convert Booking model to BookingRequestDto
  convertToRequestDto(booking: Booking): BookingRequestDto {
    return {
      username: booking.username,
      phoneNo: booking.phoneNo,
      email: booking.email,
      date: new Date().toISOString().split('T')[0], // Current date
      time: new Date().toTimeString().split(' ')[0].substring(0, 5), // Current time
      tableNo: booking.tableNo,
      guestCount: booking.guestNo || 1,
    };
  }
}