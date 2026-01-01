import { Component, OnInit } from '@angular/core';

import { BankingSessionService } from '../core/banking-session.module';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html'
  // styleUrls: ['./admin.component.scss']
})
export class AdminComponent implements OnInit {

  constructor (
    private bankingSession: BankingSessionService
  ) {}

  ngOnInit() {
    this.bankingSession.init();
  }
}
