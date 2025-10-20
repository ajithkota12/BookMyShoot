import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  adminDisplayContent: string = 'photographers';
  NotificationDisplay: boolean = false;

  photographers: any[] = [];
  availablePhotographers: any[] = [];
  approvalPhotographers: any[] = [];

  users: any[] = [];
  bookings: any[] = [];

  constructor(private http: HttpClient, private route: Router) {}

  ngOnInit(): void {
    this.fetchPhotographers();
    this.fetchUsers();
    this.fetchBookings();
  }

  // Fetch all photographers
  fetchPhotographers() {
    this.http.get<any>('http://localhost:6001/fetch-photographer').subscribe(
      (response) => {
        this.photographers = response;
        this.availablePhotographers = response.filter((p: any) => p.approval === 'approved');
        this.approvalPhotographers = response.filter((p: any) => p.approval !== 'approved');
      },
      (error) => {
        console.error('Failed to fetch photographers', error);
      }
    );
  }

  // Approve photographer
  approvePhotographer(photographerId: any) {
    this.http.put<any>('http://localhost:6001/approve-photographer', { photographerId }).subscribe(
      (response) => {
        alert("Request approved!!");
        this.fetchPhotographers();
      },
      (error) => {
        alert("Approval failed!!");
      }
    );
  }

  // Suspend photographer
  suspendPhotographer(photographerId: any) {
    this.http.put<any>('http://localhost:6001/reject-photographer', { photographerId }).subscribe(
      (response) => {
        alert("Request suspended!!");
        this.fetchPhotographers();
      },
      (error) => {
        alert("Operation failed!!");
      }
    );
  }

// Fetch all users (users + photographers only)
fetchUsers() {
  this.http.get<any>('http://localhost:6001/fetch-users').subscribe(
    (response) => {
      this.users = response.filter((user: any) => user.usertype === 'user' || user.usertype === 'photographer');
    },
    (error) => {
      console.error('Failed to fetch users', error);
    }
  );
}


  // Fetch all bookings
  fetchBookings() {
    this.http.get<any>('http://localhost:6001/fetch-bookings').subscribe(
      (response) => {
        this.bookings = response.reverse();
      },
      (error) => {
        console.error('Failed to fetch bookings', error);
      }
    );
  }

  // Cancel booking
  cancelBooking(bookingId: any) {
    this.http.post<any>('http://localhost:6001/cancel-booking', { bookingId, status: 'Cancelled by Admin' }).subscribe(
      (response) => {
        alert("Appointment cancelled!!");
        this.fetchBookings();
      },
      (error) => {
        alert("Operation failed!!");
      }
    );
  }

  // Logout
  logout() {
    localStorage.clear();
    this.route.navigate(['']);
  }
}
