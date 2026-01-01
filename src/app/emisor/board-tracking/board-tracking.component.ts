import { Component, OnInit } from '@angular/core';
import { animate, state, style, transition, trigger} from '@angular/animations';
import { MatTableDataSource, MatDialog } from '@angular/material';
import { TranslateService } from '@ngx-translate/core';

import { BankingSessionService } from '../../core/banking-session.module';
import { HttpRequestService} from '../../core/http-request.service';
import { IeventPublication, IitemPublicado } from '../subheader-emisor/subheader-emisor.component';
import { IdataTracking } from './table-tracking/table-tracking.component';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';

@Component({
  selector: 'app-board-tracking',
  templateUrl: './board-tracking.component.html',
  styleUrls: ['./board-tracking.component.scss'],
  animations: [
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})
export class BoardTrackingComponent implements OnInit {

  currentpub: IitemPublicado = null;

  topMIN_DS: MatTableDataSource<IdataTracking>;
  topINN_DS: MatTableDataSource<IdataTracking>;
  topINE_DS: MatTableDataSource<IdataTracking>;
  topREF_DS: MatTableDataSource<IdataTracking>;
  topDEL_DS: MatTableDataSource<IdataTracking>;

  reportMIN = null;
  reportINN = null;
  reportINE = null;
  reportREF = null;
  reportDEL = null;

  constructor(
    private sessionService: BankingSessionService,
    private http: HttpRequestService,
    private translate: TranslateService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
      this.sessionService.init();
  }

  loadData(event: IeventPublication) {
    this.currentpub = event.item;
    if (this.currentpub) {
      this.getTopExtranjero();
      this.getTopNational();
      this.getTopMinorista();
      this.getTopReferencia();
      this.getTopDelegacion();
      this.getInformes();
    }
  }

  getTopExtranjero() {
    this.http.post('datostop', {pubid: this.currentpub.pubid, toptype: 'INE'},
    (data) => {
      if (data && data.coderror === 'OK') {
        this.topINE_DS = new MatTableDataSource<IdataTracking>(data.datos);
      } else {
        this.topINE_DS = new MatTableDataSource<IdataTracking>(null);
      }
    });
  }

  getTopNational() {
    this.http.post('datostop', {pubid: this.currentpub.pubid, toptype: 'INN'},
    (data) => {
      if (data && data.coderror === 'OK') {
        this.topINN_DS = new MatTableDataSource<IdataTracking>(data.datos);
      } else {
        this.topINN_DS = new MatTableDataSource<IdataTracking>(null);
      }
    });
  }

  getTopMinorista() {
    this.http.post('datostop', {pubid: this.currentpub.pubid, toptype: 'MIN'},
    (data) => {
      if (data && data.coderror === 'OK') {
        this.topMIN_DS = new MatTableDataSource<IdataTracking>(data.datos);
      } else {
        this.topMIN_DS = new MatTableDataSource<IdataTracking>(null);
      }
    });
  }

  getTopReferencia() {
    this.http.post('datostop', {pubid: this.currentpub.pubid, toptype: 'REF'},
    (data) => {
      if (data && data.coderror === 'OK') {
        this.topREF_DS = new MatTableDataSource<IdataTracking>(data.datos);
      } else {
        this.topREF_DS = new MatTableDataSource<IdataTracking>(null);
      }
    });
  }

  getTopDelegacion() {
    this.http.post('datostop', {pubid: this.currentpub.pubid, toptype: 'DEL'},
    (data) => {
      if (data && data.coderror === 'OK') {
        this.topDEL_DS = new MatTableDataSource<IdataTracking>(data.datos);
      } else {
        this.topDEL_DS = new MatTableDataSource<IdataTracking>(null);
      }
    });
  }

  getInformes() {
    this.reportMIN = null;
    this.reportINN = null;
    this.reportINE = null;
    this.reportREF = null;
    this.reportDEL = null;
    this.http.post('informes', {pubid: this.currentpub.pubid, typeInfo: 'board-tracking'},
    (data) => {
    if (data && data.coderror === 'OK' && data.informes) {
        for (let i = 0; i < data.informes.length; i++) {
            if (data.informes[i].name === 'TOP_MIN') {
              this.reportMIN = data.informes[i];
            } else if (data.informes[i].name === 'TOP_INN') {
              this.reportINN = data.informes[i];
            } else if (data.informes[i].name === 'TOP_INE') {
              this.reportINE = data.informes[i];
            } else if (data.informes[i].name === 'ACC_REF') {
              this.reportREF = data.informes[i];
            } else if (data.informes[i].name === 'DEL_CONSEJO') {
              this.reportDEL = data.informes[i];
            }
        }
      }
    });
  }

  savePub(event: IeventPublication) {
    this.currentpub = event.item;
    this.translate.get('amns.emisor.borrador.saved').subscribe(trans => {
      this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: trans} });
    });
  }

}
