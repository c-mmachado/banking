import { Component, Input, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import { MatDialog } from '@angular/material';
import * as fileSaver from 'file-saver';

import { HttpRequestService } from '../../core/http-request.service';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';

export interface IReport {
  id: string;
  name: string;
  pdf: string;
  excel: string;
}

@Component({
  selector: 'app-download-pdfexcel',
  templateUrl: './download-pdfexcel.component.html',
  styleUrls: ['./download-pdfexcel.component.scss']
})
export class DownloadPdfExcelComponent implements OnInit {

  @Input() report: IReport;

  constructor(
    private http: HttpRequestService,
    private httpClient: HttpClient,
    private dialog: MatDialog,
    private translate: TranslateService) {
  }

  ngOnInit() {

  }

  getReport(key: string) {
    let headers = new HttpHeaders();
    headers = headers.append('Accept', 'application/octet-stream; charset=utf-8');
    this.httpClient.post(this.http.urlService + 'getinforme', {idfile: key},
      { headers: headers, observe: 'response', responseType: 'blob' }
    ).subscribe(
      response => {
      const filename = response.headers.get('filename');
      if (filename === null) {
        this.translate.get('anms.cards.downloaderror', {}).subscribe((res: string) => {
          const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'warn', text: res }});
        });
      } else {
        const blob = new Blob([response.body], {type: 'application/octet-stream; charset=utf-8'});
        fileSaver.saveAs(blob, filename);
      }
    });

  }
}
