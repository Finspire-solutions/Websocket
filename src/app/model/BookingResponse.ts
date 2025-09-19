export interface BookingResponse {
    id:number,
    username: string;
    email: string;
    guestCount: string;
    phoneNo: string;
    specialRequests: string;
    tableId: number;
    status: 'Pending' | 'Accepted' | 'Rejected' | 'Completed';
}