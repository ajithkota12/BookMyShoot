import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-photographer',
  templateUrl: './photographer.component.html',
  styleUrls: ['./photographer.component.css']
})
export class photographerComponent implements OnInit {

  photographerDisplayContent: string = 'home';
  NotificationDisplay: boolean = false;
  bookingphotographerId: string = '';

  username: string|null = localStorage.getItem('username');
  userId: string|null = localStorage.getItem('userid');

  bookings: any[] = [];

  constructor(private route: Router, private http: HttpClient){}


  ngOnInit(): void {
        this.fetchphotographer(localStorage.getItem('userid'));
        this.fetchBookings();
  }


  photographerId: string = '';
  studio:string = '';
  address: string = '';
  fee: number = 0;
  experience: number = 0;
  cameraname: string = '';
  availableFrom: string = '';
  availableTo: string = '';

  // fetch photographer details
  async fetchphotographer(userId:any){
      this.http.get<any>(`http://localhost:6001/fetch-photographer/${userId}`).subscribe(
        (response)=>{
          if(response === null){
          } else{
            this.photographerId = response._id;
            this.studio = response.hospital;
            this.address = response.address;
            this.fee = response.fee;
            this.experience = response.experience;
            this.cameraname = response.cameraname;
            this.availableFrom = response.availableFrom;
            this.availableTo = response.availableTo;
          }
        }
      ), (error:any)=>{
        console.log(error);
      }
  }

// update details

updateData(){
  this.http.post<any>('http://localhost:6001/update-photographer-data', {userId: this.userId, photographerName: this.username, studio: this.studio, address: this.address, fee: this.fee, experience: this.experience, cameraname: this.cameraname, availableFrom: this.availableFrom, availableTo: this.availableTo }).subscribe(
    (response)=>{
      alert("updated!!");
      this.fetchphotographer(localStorage.getItem('userid'));
    }
  ), (error:any)=>{
    alert('Update failed!!');
  }
}


// fetch bookings

fetchBookings(){
  this.http.get<any>('http://localhost:6001/fetch-bookings').subscribe(
    (response)=>{
        this.bookings = response.reverse();
    }
  )
}


// Cancel bookings

cancelBooking(bookingId:any){
  this.http.post<any>('http://localhost:6001/cancel-booking', {bookingId, status: 'Cancelled by photographer'}).subscribe(
    (response)=>{
      alert("Appointment cancelled!!");
      this.fetchBookings();
    }
  ), (error: any)=>{
    alert("Operation failed!!");
  }
}


  

  logout (){
    localStorage.clear();
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        localStorage.removeItem(key);
      }
    }
    this.route.navigate(['']);
  }
}
