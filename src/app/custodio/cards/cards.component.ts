import { Component, OnInit, OnDestroy, ViewChild, AfterContentInit } from '@angular/core';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatTableDataSource, MatPaginator, MatSort } from '@angular/material';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import * as fileSaver from 'file-saver';

import { BankingSessionService, ISession } from '../../core/banking-session.module';
import { IMeeting } from '../../bankingAccess/meetings/meetings.model';
import { ICustomer } from '../customers/customers.model';
import { HttpRequestService } from '../../core/http-request.service';
import { ICard } from './cards.model';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';

@Component({
  selector: 'app-cards',
  templateUrl: './cards.component.html',
  styleUrls: ['./cards.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0', display: 'none' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})
export class CardsComponent implements OnInit, OnDestroy, AfterContentInit {
  user: ISession;
  meeting: IMeeting;
  customer: ICustomer;
  displayedColumns: string[] = ['refere', 'num', 'shareholder', 'shares', 'voteType', 'buttons'];
  cardsSrc: MatTableDataSource<any>;
  localStorageData = null;
  resultsLength = 0;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  selected: any;
  successMsg: string;
  errorMsg: string;
  afterCloseSubscribe = null; // handler del dialog box
  inConfirmMode = false;

  constructor(
    private location: Location,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    public session: BankingSessionService,
    private http: HttpRequestService,
    private httpClient: HttpClient,
    private translate: TranslateService
  ) {}

  ngOnInit() {
    this.localStorageData = this.session.init();
    this.meeting = this.session.currentmeeting;
    if (this.meeting === null) {
      this.http.post('currentjunta', {},
        (data) => {
          this.session.currentmeeting = <IMeeting>data;
          this.meeting = this.session.currentmeeting;
        }
      );
    }
    const url = this.route.snapshot.url.join().split(',');
    this.inConfirmMode = url[0] === 'confirmacion';
    if (this.inConfirmMode) {
      this.displayedColumns.splice(this.displayedColumns.indexOf('buttons'), 1);
    }
    const meetingId = this.route.snapshot.paramMap.get('jid');
    const customerId = this.route.snapshot.paramMap.get('cid');
    this.user = <ISession>this.session.get();
    this.http.post('custodios', { 'juntaid': meetingId, 'custodioid': customerId },
      (data) => {
        if (!data || !data.custodios) {
          this.errorMsg = 'Http response data undefined';
          return;
        } else if (data && data.coderror !== 'OK') {
          this.errorMsg = 'An unexpected error has occurred';
          return;
        } else {
            for (let i = 0; i < data.custodios.length; i++) {
              if (data.custodios[i].id === customerId) {
                this.customer = <ICustomer>data.custodios[i];
              }
            }
            this.cargartarjetas();
        }
      });
  }

  ngAfterContentInit() {
    this.cargartarjetas();
  }

  ngOnDestroy() {
  }

  cargartarjetas() {
    this.http.post('tarjetavotos', {},
      (data) => {
      if (data && data.coderror === 'OK') {
        for (let i = 0; i < data.tarjetas.length; i++) {
          this.translate.get('anms.votos.votetype.' +  data.tarjetas[i].voteType, {}).subscribe((res: string) => {
              data.tarjetas[i].voteTypeName = res; // data.tarjetas[i].voteType;
          });
        }
        this.cardsSrc = new MatTableDataSource<ICard>(data.tarjetas);
        this.cardsSrc.paginator = this.paginator;
        this.cardsSrc.sort = this.sort;
        this.resultsLength =  data.tarjetas.length;
      }
    });
  }

  importData() {
    this.translate.get('anms.cards.importdata.ask').subscribe(trans => {
      let dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'ask', text: trans}});
      this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
        if (result === 'OK') {
            this.http.post('importardatosgestora', {},
            (data) => {
                if (data && data.coderror === 'OK') {
                  this.translate.get('anms.cards.importdata.ok', {}).subscribe((res: string) => {
                    dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
                    this.afterCloseSubscribe = dialogRef.afterClosed().subscribe( _ => {
                      this.cargartarjetas();
                    });
                  });
                } else {
                  this.translate.get('anms.cards.importdata.error', {}).subscribe((res: string) => {
                    dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
                  });
                }
            });
        }
      });
    });
  }

  add() {
    this.router.navigate(['juntas', this.meeting.juntaid, 'custodios', this.customer.id, 'votos', '0', '0', 'new']);
  }

  globalvote() {
    this.router.navigate(['juntas', this.meeting.juntaid, 'globalvote']);
  }

  remove(card: ICard) {
    this.translate.get('anms.dialog.confirmdeleteItem').subscribe(trans => {
      let dialogRef = this.dialog.open(DialogBoxComponent, {
        data: { type: 'ask', text: trans}
      });
      this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
        if ( !(result === undefined) && result === 'OK' ) {
            this.http.post('deltarjeta', {entity: card.entity, refere: card.refere, num: card.num},
            (_) => {
                this.translate.get('anms.cards.deleteok', {}).subscribe((res: string) => {
                  dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
                  this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result2 => {
                    this.cargartarjetas();
                  });
                });
            });
        }
      });
    });
  }

  edit(card: ICard) {
    if (this.user.aplica === 'GES' || this.session.getSubstAplica() === 'GES') {
      this.router.navigate(['juntas', this.meeting.juntaid, 'globalvote', this.customer.id, 'votos', card.entity, card.refere, card.num]);
    } else {
      this.router.navigate(['juntas', this.meeting.juntaid, 'custodios', this.customer.id, 'votos', card.entity, card.refere, card.num]);
    }
  }

  excelSan() {
    let headers = new HttpHeaders();
    headers = headers.append('Accept', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet; charset=utf-8');
    this.httpClient.post(this.http.urlService + 'downloadexcelsan', {idioma: this.localStorageData.idioma },
      { headers: headers, observe: 'response', responseType: 'blob' }
    ).subscribe(
      response => {
      const filename = response.headers.get('filename');
      if (filename === null) {
        this.translate.get('anms.cards.downloaderror', {}).subscribe((res: string) => {
            this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
        });
      } else {
        const blob = new Blob([response.body], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet; charset=utf-8'});
        fileSaver.saveAs(blob, filename);
      }
    });
  }

  confirmations() {
    let headers = new HttpHeaders();
    headers = headers.append('Accept', 'application/x-zip; charset=utf-8');
    this.httpClient.post(this.http.urlService + 'downloadconfirmation', {idioma: this.localStorageData.idioma },
      { headers: headers, observe: 'response', responseType: 'blob' }
    ).subscribe(
      response => {
      const filename = response.headers.get('filename');
      if (filename === null) {
        this.translate.get('anms.cards.downloaderror', {}).subscribe((res: string) => {
            this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
        });
      } else {
        const blob = new Blob([response.body], {type: 'application/x-zip; charset=utf-8'});
        fileSaver.saveAs(blob, filename);
      }
    });
  }

  excelDetailed() {
    let headers = new HttpHeaders();
    headers = headers.append('Accept', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet; charset=utf-8');
    this.httpClient.post(this.http.urlService + 'downloadexceldetail', {idioma: this.localStorageData.idioma },
      { headers: headers, observe: 'response', responseType: 'blob' }
    ).subscribe(
      response => {
      const filename = response.headers.get('filename');
      if (filename === null) {
        this.translate.get('anms.cards.downloaderror', {}).subscribe((res: string) => {
            this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
        });
      } else {
        const blob = new Blob([response.body], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet; charset=utf-8'});
        fileSaver.saveAs(blob, filename);
      }
    });
  }

  excel() {
    let headers = new HttpHeaders();
    headers = headers.append('Accept', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet; charset=utf-8');
    this.httpClient.post(this.http.urlService + 'downloadexcel', {},
      { headers: headers, observe: 'response', responseType: 'blob' }
    ).subscribe(
      response => {
      const filename = response.headers.get('filename');
      if (filename === null) {
        this.translate.get('anms.cards.downloaderror', {}).subscribe((res: string) => {
            this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
        });
      } else {
        const blob = new Blob([response.body], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet; charset=utf-8'});
        fileSaver.saveAs(blob, filename);
      }
    });
  }

  downloadlistcards(card: ICard) {
    let headers = new HttpHeaders();
    headers = headers.append('Accept', 'application/pdf; charset=utf-8');
    this.httpClient.post(this.http.urlService + 'downloadlistcard', {},
      { headers: headers, observe: 'response', responseType: 'blob' }
    ).subscribe(
      response => {
      const filename = response.headers.get('filename');
      if (filename === null) {
        this.translate.get('anms.cards.downloaderror', {}).subscribe((res: string) => {
          this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
      });
      } else {
        const blob = new Blob([response.body], {type: 'application/pdf; charset=utf-8'});
        fileSaver.saveAs(blob, filename);
      }
    });
  }

  downcards(card: ICard) {
      let headers = new HttpHeaders();
      headers = headers.append('Accept', 'application/pdf; charset=utf-8');
      this.httpClient.post(this.http.urlService + 'downloadcard', card,
        { headers: headers, observe: 'response', responseType: 'blob' }
      ).subscribe(
        response => {
        const filename = response.headers.get('filename');
        if (filename === null) {
          this.translate.get('anms.cards.downloaderror', {}).subscribe((res: string) => {
            this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
          });
        } else {
          const blob = new Blob([response.body], {type: 'application/pdf; charset=utf-8'});
          fileSaver.saveAs(blob, filename);
        }
      });
  }

  applyFilter(filterValue: string) {
    this.cardsSrc.filter = filterValue.trim().toLowerCase();
  }

  back() {
    this.location.back();
  }
}
