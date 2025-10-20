import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-payment',
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.css']
})
export class PaymentComponent implements OnInit {
  amount: number = 0;
  photographerName: string = '';
  bookingDate: string = '';
  bookingTime: string = '';
  selectedMethod: string = '';
  selectedUpiApp: string = '';
  showSuccess = false;

  cardNumber: string = '';
  cvv: string = '';
  expiry: string = '';

  upiApps = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI'];

  constructor(private router: Router, private route: ActivatedRoute) {}

  ngOnInit() {
    // 1️⃣ Try to get state from navigation
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras.state as any;

    if (state && state.amount) {
      this.amount = state.amount;
      this.photographerName = state.photographerName;
      this.bookingDate = state.date;
      this.bookingTime = state.time;
    } else {
      // 2️⃣ Fallback: get amount from query params
      this.route.queryParamMap.subscribe(params => {
        const amt = params.get('amount');
        this.amount = amt ? Number(amt) : 0;
        this.photographerName = params.get('photographerName') || '';
        this.bookingDate = params.get('date') || '';
        this.bookingTime = params.get('time') || '';
      });
    }
  }

  confirmPay() {
    setTimeout(() => {
      this.showSuccess = true;
      setTimeout(() => this.router.navigate(['/user/bookings']), 2000);
    }, 1000);
  }
}
