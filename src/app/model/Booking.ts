export interface Booking {
  username: string;
  email: string;
  phoneNo: string;
  tableNo: number;
  date: Date;
  time: number;
  guestNo:number;
  specialRequests?: string;
  status?: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED';
}

