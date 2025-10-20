import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.css']
})
export class UserComponent implements OnInit {

  userDisplayContent: string = 'home';
  NotificationDisplay: boolean = false;

  username: string | null = localStorage.getItem('username');
  userId: string | null = localStorage.getItem('userid');

  photographers: any[] = [];
  availablephotographers: any[] = [];
  bookings: any[] = [];

  bookingphotographerId: string = '';
  bookingDateTime: string = '';
  bookingDuration: number = 3; // default min 3 hours
  bookingDurationType: 'hours' | 'days' = 'hours';
  calculatedPrice: number = 0;

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.fetchphotographers();
    this.fetchBookings();
  }

  // Fetch all photographers
  fetchphotographers() {
    this.http.get<any>('http://localhost:6001/fetch-photographer').subscribe(
      (response) => {
        this.photographers = response;
        this.availablephotographers = response.filter((p: any) => p.approval === 'approved');
      },
      (error) => {
        console.error('Failed to fetch photographers', error);
      }
    );
  }

  // Fetch user bookings
  fetchBookings() {
    this.http.get<any>('http://localhost:6001/fetch-bookings').subscribe(
      (response) => {
        this.bookings = response.filter((b: any) => b.userId === this.userId).reverse();
      },
      (error) => {
        console.error('Failed to fetch bookings', error);
      }
    );
  }

  // Update price dynamically based on duration
  updatePrice(baseFee: number) {
    let totalHours = this.bookingDurationType === 'days' ? this.bookingDuration * 24 : this.bookingDuration;
    if (totalHours < 3) totalHours = 3; // min 3 hours
    this.calculatedPrice = baseFee * totalHours / 3; // proportional pricing
  }

 handleBooking(photographer: any) {
  if (!this.bookingDateTime) {
    alert("Please select a date & time");
    return;
  }

  const bookingDate = this.bookingDateTime.slice(0, 10);
  const bookingTime = this.bookingDateTime.slice(11, 16);

  // ✅ Always calculate price immediately before navigating
  this.updatePrice(photographer.fee);

  if (this.calculatedPrice <= 0) {
    alert("Invalid price. Please select duration properly.");
    return;
  }

  this.router.navigate(['/payment'], {
    state: {
      amount: this.calculatedPrice,
      photographerName: photographer.PhotoGrapherName,
      date: bookingDate,
      time: bookingTime
    },
    queryParams: {
      amount: this.calculatedPrice,
      photographerName: photographer.PhotoGrapherName,
      date: bookingDate,
      time: bookingTime
    }
  });
}

  // Cancel booking
  cancelBooking(bookingId: string) {
    this.http.post<any>('http://localhost:6001/cancel-booking', { bookingId, status: 'Cancelled by User' }).subscribe(
      () => {
        alert("Booking cancelled!");
        this.fetchBookings();
      },
      () => {
        alert("Operation failed!");
      }
    );
  }

  // Logout
  logout() {
    localStorage.clear();
    this.router.navigate(['']);
  }
}
