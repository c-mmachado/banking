import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { trigger, style, transition, animate, state } from '@angular/animations';
import { TranslateService } from '@ngx-translate/core';
import { MatDialog } from '@angular/material';

import { IMeeting } from './meetings.model';
import { HttpRequestService } from '../../core/http-request.service';
import { BankingSessionService, ISession } from '../../core/banking-session.module';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';

@Component({
  selector: 'app-meetings',
  templateUrl: './meetings.component.html',
  styleUrls: ['./meetings.component.scss'],
  animations: [
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})

export class MeetingsComponent implements OnInit {
  meetings: IMeeting[] = [];
  user: ISession;
  successMsg: string;
  errorMsg: string;

  constructor(
    private http: HttpRequestService,
    private session: BankingSessionService,
    private dialog: MatDialog,
    private translate: TranslateService
  ) { }

  ngOnInit() {
    try {
      this.user = <ISession>this.session.get();
      this.http.post('juntas', {},
        (data) => {
          if (data && data.coderror === 'OK') {
            if (data.juntas.length === 0) {
              this.translate.get('anms.meetings.norecords', {}).subscribe((res: string) => {
                const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'warn', text: res }});
              });
            } else {
                for (let i = 0; i < data.juntas.length; i++) {
                  this.meetings.push(<IMeeting>data.juntas[i]);
                }
            }
          } else {
            this.translate.get('anms.meetings.error.loading', {}).subscribe((res: string) => {
              const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res }});
            });
          }
        },
        (err: HttpErrorResponse) => {
          this.errorMsg = err.message;
        });
    } catch (e) {
      this.errorMsg = e.msgerror;
    }
  }

}
