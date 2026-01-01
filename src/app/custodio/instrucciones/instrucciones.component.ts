import { Component, OnInit , ViewChild, LOCALE_ID, OnDestroy } from '@angular/core';
import { animate, state, style, transition, trigger} from '@angular/animations';
import { ActivatedRoute } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Location } from '@angular/common';
import { MatDialog, MatPaginator, MatTableDataSource, MatSort } from '@angular/material';
import { TranslateService } from '@ngx-translate/core';

import * as fileSaver from 'file-saver';
import { UploadEvent, UploadFile, FileSystemFileEntry, FileSystemDirectoryEntry } from 'ngx-file-drop';

import { HttpRequestService} from '../../core/http-request.service';
import { BankingSessionService } from '../../core/banking-session.module';
import { IMeeting } from '../../bankingAccess/meetings/meetings.model';
import { ICustomer } from '../customers/customers.model';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';

@Component({
  selector: 'app-instrucciones',
  templateUrl: './instrucciones.component.html',
  styleUrls: ['./instrucciones.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({height: '0px', minHeight: '0', display: 'none'})),
      state('expanded', style({height: '*'})),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})
export class InstruccionesComponent implements OnInit, OnDestroy {
  meeting: IMeeting; // header
  customer: ICustomer; // header
  afterCloseSubscribe = null; // handler del dialog box
  msgText = ''; // area de mensagens de erro

  public files: UploadFile[] = [];
  public fileSelected: File = null;

  displayedColumns: string[] = ['filename', 'date', 'cards', 'shares', 'errors', 'comments', 'download', 'deleted'];
  instruccionesSource: MatTableDataSource<any>;

  currentFileId = null;

  resultsLength = 0;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  expandedElement: false;

  constructor(
    private location: Location,
    private dialog: MatDialog,
    private rutaActiva: ActivatedRoute,
    private http: HttpRequestService,
    private httpClient: HttpClient,
    public session: BankingSessionService,
    private translate: TranslateService
  ) {}

  ngOnInit() {
    this.session.init();
    this.meeting = this.session.currentmeeting;
    if (this.meeting === null) {
      this.http.post('currentjunta', {},
        (data) => {
          this.session.currentmeeting = <IMeeting>data;
          this.meeting = this.session.currentmeeting;
        }
      );
    }
    this.getInstrucciones();
  }

  ngOnDestroy() {
    if (this.afterCloseSubscribe) {
      this.afterCloseSubscribe.unsubscribe();
    }
  }

  getInstrucciones() {
    const juntaid = this.rutaActiva.snapshot.paramMap.get('jid');
    this.currentFileId = null;
    this.http.post('listuploads', { juntaid : juntaid},
    (data) => {
      if (data && data.coderror === 'OK') {
        this.instruccionesSource = new MatTableDataSource<any>(data.uploads);
        this.instruccionesSource.paginator = this.paginator;
        this.instruccionesSource.sort = this.sort;
        this.resultsLength =  data.uploads.length;
        for (let i = 0; i < data.uploads.length; i++) {
          if (!data.uploads[i].deleted) {
            this.currentFileId = data.uploads[i].idfile;
          }
        }
      }
    });
  }

  applyFilter(filterValue: string) {
    this.instruccionesSource.filter = filterValue.trim().toLowerCase();
  }

  dropped(event: UploadEvent) {
    this.files = event.files;
    for (const droppedFile of event.files) {
      if (droppedFile.fileEntry.isFile) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {
          this.fileSelected = file;
        });
      } else {
        const fileEntry = droppedFile.fileEntry as FileSystemDirectoryEntry;
      }
    }
  }

  fileOver(event: any) {
  }

  fileLeave(event: any) {
  }

  onFileChanged(event: any) {
    const file = event.target.files[0];
    this.fileSelected = event.target.files[0];
  }

  uploadFile() {
    this.translate.get('anms.instructions.warning', {}).subscribe((res: string) => {
      let dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'ask', text: res}});
      this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
        if (result === 'OK') {
          const formDataParam = new FormData();
          formDataParam.append('custodiofile', this.fileSelected, this.fileSelected.name);
          formDataParam.append('locale', this.session.languageSelected);
          this.http.post('upload', formDataParam,
            (data) => {
              if (data && data.coderror === 'OK') {
                this.translate.get('anms.instructions.sendok', {}).subscribe((res2: string) => {
                  dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res2} });
                });
                this.fileSelected = null;
                this.getInstrucciones();
              } else {
                if (data.numerror === '333') {
                  this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: data.msgerror} });
                } else {
                  this.translate.get('anms.instructions.sendnok', {}).subscribe((res2: string) => {
                    dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res2} });
                  });
                }
              }
          });
        } else {
          this.fileSelected = null;
        }
      });
    });
  }

  deleteFile() {
    this.translate.get('anms.instructions.deletewarning', {}).subscribe((res: string) => {
      let dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'ask', text: res}});
      this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
        if (result === 'OK') {
          this.http.post('delfichero', {idfile: this.currentFileId}, (data) => {
            if (data && data.coderror === 'OK') {
              this.translate.get('anms.instructions.delete.ok', {}).subscribe((res2: string) => {
                dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res2} });
                this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(() => {
                    this.getInstrucciones();
                });
              });
            } else {
              this.translate.get('anms.instructions.delete.nok', {}).subscribe((res2: string) => {
                dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res2} });
                this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(() => {
                  this.fileSelected = null;
                });
              });
            }
          });
        }
      });
    });
  }

  downloadInstrucciones(element: any) {
    let headers = new HttpHeaders();
    headers = headers.append('Accept', 'application/octet-stream; charset=utf-8');
    this.httpClient.post(this.http.urlService + 'downloadfile', {idfile : element.filename},
      { headers: headers, observe: 'response', responseType: 'blob' }
    ).subscribe(
      response => {
      const filename = response.headers.get('filename');
      if (filename === null) {
        this.translate.get('anms.instructions.errordowloading', {}).subscribe((res: string) => {
          const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res} });
        });
      } else {
        const blob = new Blob([response.body], {type: 'application/octet-stream; charset=utf-8'});
        fileSaver.saveAs(blob, filename);
      }
    });
  }

  back() {
    this.location.back();
  }

}
