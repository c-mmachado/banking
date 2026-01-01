import { Component, OnInit } from '@angular/core';
import { animate, state, style, transition, trigger} from '@angular/animations';
import { Router, ActivatedRoute } from '@angular/router';
import { MatDialog, MatTableDataSource } from '@angular/material';
import { HttpErrorResponse, HttpClient, HttpHeaders } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';

import * as fileSaver from 'file-saver';

import { HttpRequestService } from '../../core/http-request.service';
import { BankingSessionService } from '../../core/banking-session.module';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';

interface ICustodio {
  id: string;
  name: string;
  image: string;
  cards: number;
  shares: number;
  lastupdate?: string;
  updates?: number;
  sent?: boolean;
  sentdate?: Date;
  confirmed?: boolean;
  confirmeddate?: Date;
}

@Component({
  selector: 'app-cust-tracking',
  templateUrl: './cust-tracking.component.html',
  styleUrls: ['./cust-tracking.component.scss'],
  animations: [
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})
export class CustTrackingComponent implements OnInit {

  custodiosDS: MatTableDataSource<ICustodio>;
  custodiosCols = ['image', 'cards', 'shares', 'sent', 'sentdate', 'confirmed', 'confirmeddate', 'reports'];

  localStorageData = null;

  constructor(
    private router: Router,
    private rutaActiva: ActivatedRoute,
    private http: HttpRequestService,
    public session: BankingSessionService,
    private httpClient: HttpClient,
    private dialog: MatDialog,
    private translate: TranslateService
  ) { }

  ngOnInit() {
    this.localStorageData = this.session.init();
    this.getDatosCustodio();
  }

  getDatosCustodio() {
    this.http.post('custtracking', {},
    (data) => {
      if (data && data.coderror === 'OK') {
        this.custodiosDS = new MatTableDataSource<ICustodio>(data.custodios);
      }
    });
  }

  getTarjetasDoc(cdobjeto: string) {
    let headers = new HttpHeaders();
    headers = headers.append('Accept', 'application/octet-stream; charset=utf-8');
    this.httpClient.post(this.http.urlService + 'cardlist', {custodioid: cdobjeto },
      { headers: headers, observe: 'response', responseType: 'blob' }
      ).subscribe(
        response => {
        const filename = response.headers.get('filename');
        if (filename === null) {
          this.translate.get('anms.cards.downloaderror', {}).subscribe((res: string) => {
              const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
          });
        } else {
          const blob = new Blob([response.body], {type: 'application/octet-stream; charset=utf-8'});
          fileSaver.saveAs(blob, filename);
        }
    });
  }

  getExcelDoc(cdobjeto: string) {
    let headers = new HttpHeaders();
    headers = headers.append('Accept', 'application/octet-stream; charset=utf-8');
    this.httpClient.post(this.http.urlService + 'excelsan', {custodioid: cdobjeto, idioma: this.localStorageData.idioma },
      { headers: headers, observe: 'response', responseType: 'blob' }
      ).subscribe(
        response => {
        const filename = response.headers.get('filename');
        if (filename === null) {
          this.translate.get('anms.cards.downloaderror', {}).subscribe((res: string) => {
              const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
          });
        } else {
          const blob = new Blob([response.body], {type: 'application/octet-stream; charset=utf-8'});
          fileSaver.saveAs(blob, filename);
        }
    });
  }

  getConfirmacionDoc(cdobjeto: string) {
    let headers = new HttpHeaders();
    headers = headers.append('Accept', 'application/octet-stream; charset=utf-8');
    this.httpClient.post(this.http.urlService + 'confirms', {custodioid: cdobjeto },
      { headers: headers, observe: 'response', responseType: 'blob' }
      ).subscribe(
        response => {
        const filename = response.headers.get('filename');
        if (filename === null) {
          this.translate.get('anms.cards.downloaderror', {}).subscribe((res: string) => {
              const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
          });
        } else {
          const blob = new Blob([response.body], {type: 'application/x-zip; charset=utf-8'});
          fileSaver.saveAs(blob, filename);
        }
    });
  }

  back() {
    const juntaid = this.rutaActiva.snapshot.paramMap.get('jid');
    this.router.navigate(['optionsemi/' + juntaid]);
  }
}
