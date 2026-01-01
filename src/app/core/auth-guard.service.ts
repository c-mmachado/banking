import { Injectable } from '@angular/core';
import {CanActivate, Router, RouterStateSnapshot, ActivatedRouteSnapshot} from '@angular/router';

import { BankingSessionService } from './banking-session.module';

@Injectable()
export class AuthGuardService implements CanActivate {
  // bankingSession : any = null;

  constructor(
    private router: Router,
    private bankingSession: BankingSessionService
  ) {
    // this.bankingSession= new BankingSessionClass;
  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const isLoggedIn = this.bankingSession.validSession();
    if (isLoggedIn) {
      return true;
    } else {
      this.router.navigate(['login']);
      return false;
    }
  }

}
