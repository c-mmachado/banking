import { Component, OnInit } from '@angular/core';
import { MatIconRegistry } from '@angular/material';
import { Router } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';

import { BankingSessionService } from './core/banking-session.module';

@Component({
  selector: 'app-root',
  template: `<router-outlet></router-outlet>`
})
export class AppComponent implements OnInit {

  constructor(
    private icons: MatIconRegistry,
    private sanitizer: DomSanitizer,
    private router: Router,
    private bankingSession: BankingSessionService
  ) {}

  ngOnInit() {
    this.bankingSession.init();
  }

}
