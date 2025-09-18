import SockJS from 'sockjs-client';
import { Injectable } from '@angular/core';
import { Client, IMessage } from '@stomp/stompjs';
import { Subject } from 'rxjs';
import { Booking } from '../model/Booking';
import { BookingAction } from '../model/BookingAction';
import { BookingResponse } from '../model/BookingResponse';

export interface NotificationModel {
  id?: number;
  type: string;
  bookingId: number;
  message: string;
  timestamp?: Date;
}

export interface PendingBookingsResponse {
  content: BookingResponse[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

@Injectable({
  providedIn: 'root'
})
export class WebsocketService {
  private stompClient?: Client;
  private bookingUpdates$ = new Subject<BookingResponse>();
  private notifications$ = new Subject<NotificationModel>();
  private pendingBookings$ = new Subject<PendingBookingsResponse>();
  private connected = false;

  connect(url: string) {
    this.stompClient = new Client({
      // WebSocket endpoints are NOT affected by servlet context-path
      brokerURL: 'ws://localhost:8080/ws',
      webSocketFactory: () => {
        // Try native WebSocket first
        if (typeof WebSocket !== 'undefined') {
          try {
            return new SockJS('http://localhost:8080/api/v1/ws');
          } catch (e) {
            console.warn('Native WebSocket failed, falling back to SockJS:', e);
          }
        }
        // Fallback to SockJS - also not affected by context-path
        return new SockJS('http://localhost:8080/api/v1/ws');
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      debug: str => console.log('STOMP:', str),
    });

    this.stompClient.onConnect = () => {
      console.log('✅ STOMP connected');
      this.connected = true;

      // Subscribe to admin notifications (from your Spring Boot service)
      this.stompClient?.subscribe('/topic/adminNotifications', (msg: IMessage) => {
        const notification: NotificationModel = JSON.parse(msg.body);
        console.log('🔔 Admin Notification:', notification);
        this.notifications$.next(notification);
      });

      // Subscribe to pending bookings updates (from your Spring Boot service)
      this.stompClient?.subscribe('/topic/getAllPendingBookingDetails', (msg: IMessage) => {
        const pendingBookings: PendingBookingsResponse = JSON.parse(msg.body);
        console.log('📋 Pending Bookings Update:', pendingBookings);
        this.pendingBookings$.next(pendingBookings);
      });

      // Keep your existing subscriptions if needed
      this.stompClient?.subscribe('/topic/bookingUpdates', (msg: IMessage) => {
        const booking: BookingResponse = JSON.parse(msg.body);
        this.bookingUpdates$.next(booking);
      });

      this.stompClient?.subscribe('/topic/tableUpdates', msg => {
        console.log('📌 Table Update:', JSON.parse(msg.body));
      });

      this.stompClient?.subscribe('/topic/customerNotifications', msg => {
        console.log('🔔 Customer Notification:', JSON.parse(msg.body));
      });
    };

    this.stompClient.onDisconnect = () => {
      console.warn('❌ STOMP disconnected');
      this.connected = false;
    };

    this.stompClient.onStompError = (frame) => {
      console.error('STOMP error:', frame);
    };

    this.stompClient.activate();
  }

  disconnect() {
    if (this.stompClient) {
      this.stompClient.deactivate();
    }
  }

  sendBooking(booking: Booking) {
    if (this.connected) {
      this.stompClient?.publish({
        destination: '/app/createBooking',
        body: JSON.stringify(booking),
      });
    } else {
      console.error('WebSocket not connected yet!');
    }
  }

  updateBooking(booking: BookingAction) {
    if (this.connected) {
      this.stompClient?.publish({
        destination: '/app/bookingAction',
        body: JSON.stringify(booking),
      });
    } else {
      console.error('WebSocket not connected yet!');
    }
  }

  // Observable getters
  bookingUpdates() {
    return this.bookingUpdates$.asObservable();
  }

  notifications() {
    return this.notifications$.asObservable();
  }

  pendingBookings() {
    return this.pendingBookings$.asObservable();
  }

  isConnected(): boolean {
    return this.connected;
  }
}