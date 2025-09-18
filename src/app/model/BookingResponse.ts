export interface BookingResponse {
    id:number,
    customerName: string;
    customerPhone: string;
    guestCount: string;
    phoneNo: string;
    specialRequests: string;
    tableId: number;
    status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED';
}