import { Component, OnInit } from '@angular/core';

import { BankingSessionService } from '../core/banking-session.module';

@Component({
  selector: 'app-custodio',
  templateUrl: './custodio.component.html',
  styleUrls: ['./custodio.component.scss']
})
export class CustodioComponent implements OnInit {

  constructor(
    private bankingSession: BankingSessionService
  ) {}

  ngOnInit() {
    this.bankingSession.init();
  }
}
