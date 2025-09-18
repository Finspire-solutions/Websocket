import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { WebsocketService, NotificationModel, PendingBookingsResponse } from '../../services/websocket-service';
import { BookingHttpService } from '../../services/booking-http-service';
import { Booking } from '../../model/Booking';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingAction } from '../../model/BookingAction';
import { BookingResponse } from '../../model/BookingResponse';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking.html',
  styleUrl: './booking.css',
})
export class BookingComponent implements OnInit, OnDestroy {
  newBooking: Booking = {
    username: '',
    email: '',
    phoneNo: '',
    tableNo: 0,
    date: new Date(),
    time: 0,
    guestNo: 0,
    status: 'PENDING',
  };

  bookings: Booking[] = [];
  bookingsResponse: BookingResponse[] = [];
  notifications: NotificationModel[] = [];
  pendingBookingsData: PendingBookingsResponse | null = null;
  
  private subscriptions: Subscription[] = [];
  connectionStatus: string = 'Disconnected';

  constructor(
    private wsService: WebsocketService,
    private bookingHttpService: BookingHttpService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.connectToWebSocket();
    this.setupSubscriptions();
    this.loadInitialData();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    this.wsService.disconnect();
  }

  private connectToWebSocket(): void {
    this.wsService.connect('ws://localhost:8080/ws');
    
    // Monitor connection status
    setTimeout(() => {
      this.connectionStatus = this.wsService.isConnected() ? 'Connected' : 'Disconnected';
    }, 2000);
  }

  private setupSubscriptions(): void {
    // Subscribe to booking updates
    const bookingUpdatesSub = this.wsService.bookingUpdates().subscribe((bookingResponse) => {
      this.bookingsResponse.push(bookingResponse);
      console.log('New booking response:', bookingResponse);
      this.cdr.detectChanges(); // Ensure UI updates
    });

    // Subscribe to notifications
    const notificationsSub = this.wsService.notifications().subscribe((notification) => {
      this.notifications.unshift(notification); // Add to beginning of array
      console.log('New notification:', notification);
      this.cdr.detectChanges(); // Ensure UI updates
    });

    // Subscribe to pending bookings updates
    const pendingBookingsSub = this.wsService.pendingBookings().subscribe((pendingBookings) => {
      this.pendingBookingsData = pendingBookings;
      // Update the bookingsResponse with the latest data
      this.bookingsResponse = pendingBookings.content || [];
      console.log('Updated pending bookings:', pendingBookings);
      this.cdr.detectChanges(); // Ensure UI updates
    });

    this.subscriptions.push(bookingUpdatesSub, notificationsSub, pendingBookingsSub);
  }

  private loadInitialData(): void {
    // Load initial pending bookings via HTTP
    this.bookingHttpService.getPendingBookings(0, 10).subscribe({
      next: (response) => {
        this.pendingBookingsData = response;
        this.bookingsResponse = response.content || [];
        console.log('Initial pending bookings loaded:', response);
      },
      error: (error) => {
        console.error('Error loading initial bookings:', error);
      }
    });
  }

  submitBooking(): void {
    console.log('Submitting booking:', this.newBooking);
    
    // Convert to DTO format and create via HTTP
    const bookingRequestDto = this.bookingHttpService.convertToRequestDto(this.newBooking);
    
    this.bookingHttpService.createBooking(bookingRequestDto).subscribe({
      next: (response) => {
        console.log('Booking created successfully:', response);
        // The WebSocket notifications will be triggered automatically by the backend
        this.resetForm();
      },
      error: (error) => {
        console.error('Error creating booking:', error);
        alert('Failed to create booking. Please try again.');
      }
    });
  }

  private resetForm(): void {
    this.newBooking = {
      username: '',
    email: '',
    phoneNo: '',
    tableNo: 0,
    date: new Date(),
    time: 0,
    guestNo: 0,
    status: 'PENDING',
    };
  }

  updateStatus(id: number, status: 'ACCEPTED' | 'REJECTED') {
    // Update via HTTP service
    this.bookingHttpService.updateBookingStatus(id, status).subscribe({
      next: (response) => {
        console.log('Booking status updated:', response);
        // Update local data
        const bookingIndex = this.bookingsResponse.findIndex(b => b.id === id);
        if (bookingIndex !== -1) {
          this.bookingsResponse[bookingIndex].status = status;
        }
      },
      error: (error) => {
        console.error('Error updating booking status:', error);
        alert('Failed to update booking status. Please try again.');
      }
    });
  }

  clearNotifications(): void {
    this.notifications = [];
  }

  getStatusClass(status: string): string {
    return status?.toLowerCase() || 'pending';
  }

  formatTimestamp(timestamp: Date | undefined): string {
    if (!timestamp) return 'Unknown time';
    return new Date(timestamp).toLocaleString();
  }

  // TrackBy functions for performance optimization
  trackByNotificationId(index: number, item: NotificationModel): any {
    return item.id || index;
  }

  trackByBookingId(index: number, item: BookingResponse): any {
    return item.id || index;
  }
}