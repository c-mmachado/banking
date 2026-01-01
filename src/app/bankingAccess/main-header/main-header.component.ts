import { Component, OnInit, OnDestroy, VERSION } from '@angular/core';
import { BreakpointObserver, Breakpoints, BreakpointState } from '@angular/cdk/layout';
import { Observable } from 'rxjs';
import { MatDialog } from '@angular/material';
import { Router } from '@angular/router';

import { BankingSessionService, ISession } from '../../core/banking-session.module';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-main-header',
  templateUrl: './main-header.component.html',
  styleUrls: ['./main-header.component.scss']
})
export class MainHeaderComponent implements OnInit, OnDestroy {
  afterCloseSubscribe = null; // handler del dialog box
  sessionObserver = null; // observer de session
  public version = VERSION.full;
  logo = './assets/logo.jpg';
  languages  = [];
  languageSelected = 'en';
  isHandset: Observable<BreakpointState> = this.breakpointObserver.observe(Breakpoints.Handset);
  sessionInfo: ISession = null;

  constructor(
    private breakpointObserver: BreakpointObserver,
    private router: Router,
    private dialog: MatDialog,
    public session: BankingSessionService,
    private translate: TranslateService
  ) {}

  ngOnInit() {
    this.sessionInfo = this.session.init();
    if (!this.sessionInfo.token) {
      this.sessionInfo = null;
    }
    this.languages = this.session.getAvailableLanguages();
    this.languageSelected = this.session.getLanguageSelected();

    this.sessionObserver = this.session.getData().subscribe(
      (data: any) => {
        this.sessionInfo = data;
    });
  }

  ngOnDestroy() {
    if (this.afterCloseSubscribe) {
      this.afterCloseSubscribe.unsubscribe();
    }
    if (this.sessionObserver) {
      this.sessionObserver.unsubscribe();
    }
  }

  logoffUser() {
      this.router.navigate(['admin']);
  }

  logoff() {
    this.translate.get('anms.dialog.confirmsessionClose', {}).subscribe((res: string) => {
      const dialogRef = this.dialog.open(DialogBoxComponent, {
        data: { type: 'ask', text: res}
      });

      this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
        if ( !(result === undefined) && result === 'OK' ) {
          this.session.logoff();
          this.sessionInfo = null;
        }
      });
    });
  }

  passchange() {
    this.router.navigate(['passchange']);
  }

  onLanguageSelect(e: any) {
    this.session.updateLanguage(e.value);
  }
}
