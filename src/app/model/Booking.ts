export interface Booking {
  username: string;
  email: string;
  phoneNo: string;
  tableNo: number;
  date: Date;
  time: number;
  guestNo:number;
  status?: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED';
}

