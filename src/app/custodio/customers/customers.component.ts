import { Component, OnInit, OnDestroy } from '@angular/core';
import { Location } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material';
import { trigger, style, transition, animate, state } from '@angular/animations';
import { TranslateService } from '@ngx-translate/core';

import { HttpRequestService } from '../../core/http-request.service';
import { IMeeting } from '../../bankingAccess/meetings/meetings.model';
import { ICustomer } from './customers.model';
import { BankingSessionService, ISession } from '../../core/banking-session.module';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';

@Component({
  selector: 'app-customers',
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.scss'],
  animations: [
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})

export class CustomersComponent implements OnInit, OnDestroy {
  langChangeSubscribe = null;
  user: ISession;
  meeting: IMeeting;
  customers: ICustomer[] = [];
  selectable: ICustomer[] = [];
  addError: string;
  errorMsg: string;
  successMsg: string;
  afterCloseSubscribe = null; // handler del dialog box
  loaded = true;

  constructor(
    private location: Location,
    private session: BankingSessionService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    private http: HttpRequestService,
    private translate: TranslateService
  ) { }

  ngOnInit() {
    try {
      const meetingId = this.route.snapshot.paramMap.get('jid');
      this.user = <ISession>this.session.get();
      this.meeting = this.session.currentmeeting;
      /*
      if (this.meeting === null) {
        this.http.post('currentjunta', {},
          (data) => {
            this.session.currentmeeting = <IMeeting>data;
            this.meeting = this.session.currentmeeting;
          }
        );
      }
      */
      this.http.post('custodios', { 'juntaid': meetingId },
        (data) => {
          if (!data || !data.custodios) {
            this.errorMsg = 'Http response data undefined';
            return;
          } else if (data && data.coderror !== 'OK') {
            this.errorMsg = 'An unexpected error has occurred';
            return;
          } else {
              for (let i = 0; i < data.custodios.length; i++) {
                const customer = <ICustomer>data.custodios[i];
                this.customers.push(customer);
              }
              this.selectable = Object.assign([], this.customers);
              this.http.post('currentjunta', {},
                (meeting) => {
                  this.session.currentmeeting = <IMeeting>meeting;
                  this.meeting = this.session.currentmeeting;
                }
              );
            }
        });
    } catch (e) {
      this.errorMsg = e.msgerror;
    }
  }

  ngOnDestroy() {
    if (this.langChangeSubscribe) {
      this.langChangeSubscribe.unsubscribe();
    }
    if (this.afterCloseSubscribe) {
      this.afterCloseSubscribe.unsubscribe();
    }
  }

  confirm() {
    this.router.navigate(['confirmacion', 'juntas', this.meeting.juntaid, 'custodios', '0']);
  }

  send() {
    if (this.meeting.sinvotos > 0) {
      this.translate.get('anms.customers.sendvotes.novotes').subscribe(err => {
          this.dialog.open(DialogBoxComponent, {data: {type: 'warn', text: err} });
      });
    } else {
      this.translate.get('anms.customers.sendvotes.ask').subscribe(trans => {
        let dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'ask', text: trans}});
        this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
          if (result === 'OK') {
            const meetingId = this.route.snapshot.paramMap.get('jid');
            this.http.post('sendinstructions', {},
              (data) => {
                  if (data && data.coderror === 'OK') {
                    this.translate.get('anms.customers.sendvotes.msg').subscribe(msg => {
                      dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: msg}});
                      this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result2 => {
                        this.meeting.sent = 'S';
                      });
                    });
                  } else {
                    this.translate.get('anms.customers.sendvotes.error').subscribe(err => {
                      dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: err} });
                    });
                  }
              });
            }
        });
      });
    }
  }

  upload() {
    this.router.navigate(['instrucciones', this.meeting.juntaid]);
  }

  exists(costumer: ICustomer): boolean {
    let exists = false;
    this.customers.forEach(element => {
      if (costumer.id === element.id) {
        this.translate.get('anms.customers.error.duplicate').subscribe(data => {
          this.addError = data;
        });
        exists = true;
      }
    });
    return exists;
  }

  goToCards() {
    this.router.navigate(['juntas', this.meeting.juntaid, 'custodios', 0]);
  }

  filter(text: string) {
    if (text) {
      this.customers = this.selectable.filter(e => !e.suppress &&
        e.name.toLowerCase().indexOf(text.toLowerCase()) >= 0);
    } else {
      this.customers = this.selectable.filter(e => !e.suppress);
    }
  }

  back() {
    this.location.back();
  }
}
