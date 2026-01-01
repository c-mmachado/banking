import { Component, OnInit, OnDestroy } from '@angular/core';
import { animate, state, style, transition, trigger} from '@angular/animations';
import { MatDialog, MatTableDataSource } from '@angular/material';
import { SelectionModel } from '@angular/cdk/collections';
import { TranslateService } from '@ngx-translate/core';

import { UploadEvent, UploadFile, FileSystemFileEntry, FileSystemDirectoryEntry } from 'ngx-file-drop';

import { BankingSessionService } from '../../core/banking-session.module';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';
import { HttpRequestService} from '../../core/http-request.service';
import { IeventPublication, IitemPublicado } from '../subheader-emisor/subheader-emisor.component';

interface IitemSentidoVoto {
  punto: string;
  cdpunto: string;
  tofor: string;
  perfor: string;
  against: string;
  peragainst: string;
  abstain: string;
  perabstain: string;
  total: string;
  pertotal: string;
}

interface IvConfirmados {
  titulares: string[];
  titulares_text?: string;
  custodio: string;
  shares: string;
  capital: string;
}

@Component({
  selector: 'app-vote-advance',
  templateUrl: './vote-advance.component.html',
  styleUrls: ['./vote-advance.component.scss'],
  animations: [
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})
export class VoteAdvanceComponent implements OnInit, OnDestroy {

  dataSession = null;
  afterCloseSubscribe = null; // for dialog box
  currentpub: IitemPublicado = null;
  esBorrador = false;

  // vars for select edit fields
  itemSel: number;
  fieldSel: string;
  tableSelected: number;

  apiKeyTinyMce = 'test';
  tinymceConfig = {
    skin_url: '/assets/tinymce/skins/lightgray',
    plugins: 'link textcolor colorpicker autoresize lists advlist',
    menu: {},
    toolbar:
      'undo redo | styleselect | bold italic | link image | ' +
      'alignleft aligncenter alignright alignjustify indent outdent numlist bullist | ' +
      'forecolor backcolor | fontsizeselect | removeformat',
    branding: false,
    // language: 'es',
    autoresize_on_init: true,
    paste_data_images: true
  };

  dataResumenEjecutivo = null;

  disclaimerSentidoVoto = '';
  sVotoDS: MatTableDataSource<IitemSentidoVoto>;
  sVotoSelModel = new SelectionModel<IitemSentidoVoto>(true, []);
  sVotoCols = ['cdpunto', 'tofor', 'against', 'abstain', 'total', 'perfor', 'peragainst', 'perabstain', 'pertotal'];
  sVotoEditCols = ['cdpunto', 'tofor', 'against', 'abstain', 'total', 'perfor', 'peragainst', 'perabstain', 'pertotal', 'select'];

  disclaimerConfirmados = '';
  vConfirmadosDS: MatTableDataSource<IvConfirmados>;
  vConfirmadosSelModel = new SelectionModel<IvConfirmados>(true, []);
  vConfirmadosCols: string[] = ['titulares', 'custodio', 'shares', 'capital'];
  vConfirmadosEditCols: string[] = ['titulares', 'custodio', 'shares', 'capital', 'select'];

  vConfirmadosTotalShares: number;
  vConfirmadosTotalSharesPorc: number;
  vConfirmadosTotalCap: number;
  vConfirmadosTotalCapPorc: number;

  report = null;

  public files: UploadFile[] = [];
  public fileSelected: File = null;

  constructor(
    private sessionService: BankingSessionService,
    private http: HttpRequestService,
    private dialog: MatDialog,
    private translate: TranslateService
  ) {}

  ngOnInit() {
    this.dataSession = this.sessionService.init();
  }

  ngOnDestroy() {
    if (this.afterCloseSubscribe !== null) {
      this.afterCloseSubscribe.unsubscribe();
    }
  }

  loadData(event: IeventPublication) {
    this.currentpub = event.item;
    this.esBorrador = event.esBorrador;
    if (this.currentpub) {
      this.getResumenEjecutivo(this.currentpub.pubid);
      this.getDatosSentidoVoto(this.currentpub.pubid);
      this.getDatosVotosConfirmados(this.currentpub.pubid);
      this.getInformes(this.currentpub.pubid);
    }
  }

  loadDataInBorrador(event: IeventPublication) {
    if (event && event.item) {
      this.getResumenEjecutivo(event.item.pubid);
      this.getDatosSentidoVoto(event.item.pubid);
      this.getDatosVotosConfirmados(event.item.pubid);
      this.getInformes(event.item.pubid);
    }
  }

  getInformes(pubid: string) {
    this.report = null;
    this.http.post('informes', {pubid: pubid, typeInfo: 'vote-advance'},
    (data) => {
    if (data && data.coderror === 'OK' && data.informes) {
        for (let i = 0; i < data.informes.length; i++) {
            if (data.informes[i].name === 'DOC_ANTICIPO_VOTO') {
              this.report = data.informes[i];
            }
        }
      }
    });
  }

  getResumenEjecutivo(pubid: string) {
    this.http.post('resumenejecutivo', {pubid:  pubid},
      (data) => {
        if (data && data.coderror === 'OK') {
          this.dataResumenEjecutivo = data.resumen;
        } else {
          this.dataResumenEjecutivo = ' ';
        }
      });
  }

  getDatosSentidoVoto(pubid: string) {
    this.http.post('datossentidovoto', {pubid:  pubid},
      (data) => {
        if (data && data.coderror === 'OK') {
          this.disclaimerSentidoVoto = data.disclaimer;
          this.sVotoDS = new MatTableDataSource<IitemSentidoVoto>(data.sentidovoto);
        } else {
          this.disclaimerSentidoVoto = '';
          this.sVotoDS = new MatTableDataSource<IitemSentidoVoto>(null);
        }
      });
  }

  getDatosVotosConfirmados(pubid: string) {
    this.http.post('datosvotosconfirmados', {pubid:  pubid},
    (data) => {
      if (data && data.coderror === 'OK') {
        this.disclaimerConfirmados = data.disclaimer;
        if (data.votos !== null) {
          for (const x of data.votos) {
            x.titulares_text = x.titulares.join('\n');
          }
        }
        this.vConfirmadosDS = new MatTableDataSource<IvConfirmados>(data.votos);
        this.vConfirmadosTotalShares = data.totalshares;
        this.vConfirmadosTotalSharesPorc = data.totalporc;
        this.vConfirmadosTotalCap = data.totalcap;
        this.vConfirmadosTotalCapPorc = data.totalcapporc;
      } else {
        this.disclaimerConfirmados = '';
        this.vConfirmadosDS = new MatTableDataSource<IvConfirmados>(null);
        this.vConfirmadosTotalShares = 0;
        this.vConfirmadosTotalSharesPorc = 0;
        this.vConfirmadosTotalCap = 0;
        this.vConfirmadosTotalCapPorc = 0;
      }
    });
  }

// TABLA SENTIDO DEL VOTO

  getColumnSentidoVoto(): string[] {
    return ((this.dataSession.admin && this.esBorrador) ? this.sVotoEditCols : this.sVotoCols);
  }

  addSentidoVotoRow() {
      const newRow = {punto: '', cdpunto: '', tofor: '', perfor: '',
                      against: '', peragainst: '', abstain: '', perabstain: '',
                      total: '', pertotal: ''};
      if (this.sVotoDS.data) {
        this.sVotoDS.data.push(newRow);
        this.sVotoDS = new MatTableDataSource<IitemSentidoVoto>(this.sVotoDS.data);
      } else {
        this.sVotoDS = new MatTableDataSource<IitemSentidoVoto>([newRow]);
      }
      this.sVotoSelModel = new SelectionModel<IitemSentidoVoto>(true, []);
  }

  dupSentidoVotoRows() {
    const count = this.sVotoSelModel.selected.length;
    if (count === 0) {
      this.translate.get('amns.emisor.tabla.seleccionvacia').subscribe(trans => {
        this.dialog.open(DialogBoxComponent, {  // width: '400px',
          data: { type: 'warn', text: trans}
        });
      });
    } else {
      this.translate.get('amns.emisor.tabla.duplicar.warning').subscribe(trans => {
        const dialogRef = this.dialog.open(DialogBoxComponent, {  // width: '400px',
          data: { type: 'ask', text: trans}
        });
        this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
          if ( !(result === undefined) && result === 'OK' ) {
            this.sVotoSelModel.selected.forEach(item => {
              const row = Object.assign({}, this.sVotoDS.data.find(d => d === item));
              this.sVotoDS.data.push(row);
            });
            this.sVotoDS = new MatTableDataSource<IitemSentidoVoto>(this.sVotoDS.data);
            this.sVotoSelModel = new SelectionModel<IitemSentidoVoto>(true, []);
          }
          if (this.afterCloseSubscribe ) {
            this.afterCloseSubscribe.unsubscribe();
          }
        });
      });
    }
  }

  delSentidoVotoRows() {
    const count = this.sVotoSelModel.selected.length;
    if (count === 0) {
      this.translate.get('amns.emisor.tabla.seleccionvacia').subscribe(trans => {
        this.dialog.open(DialogBoxComponent, {  // width: '400px',
          data: { type: 'warn', text: trans}
        });
      });
    } else {
      this.translate.get('amns.emisor.tabla.borrar.warning').subscribe(trans => {
        const dialogRef = this.dialog.open(DialogBoxComponent, {  // width: '400px',
          data: { type: 'ask', text: trans}
        });
        this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
          if ( !(result === undefined) && result === 'OK' ) {
            this.sVotoSelModel.selected.forEach(item => {
              const index: number = this.sVotoDS.data.findIndex(d => d === item);
              this.sVotoDS.data.splice(index, 1);
            });
            this.sVotoDS = new MatTableDataSource<IitemSentidoVoto>(this.sVotoDS.data);
            this.sVotoSelModel = new SelectionModel<IitemSentidoVoto>(true, []);
          }
          if (this.afterCloseSubscribe ) {
            this.afterCloseSubscribe.unsubscribe();
          }
        });
      });
    }
  }

// TABLA VOTOS CONFIRMADOS

  getColumnVotosConfirmados(): string[] {
    return ((this.dataSession.admin && this.esBorrador) ? this.vConfirmadosEditCols : this.vConfirmadosCols);
  }

  addVotosConfirmadosRow() {
    const newRow = {titulares: null,
                      titulares_text: '',
                      custodio: '',
                      shares: '',
                      capital: ''};
    if (this.vConfirmadosDS.data) {
      this.vConfirmadosDS.data.push(newRow);
      this.vConfirmadosDS = new MatTableDataSource<IvConfirmados>(this.vConfirmadosDS.data);
    } else {
      this.vConfirmadosDS = new MatTableDataSource<IvConfirmados>([newRow]);
    }
    this.vConfirmadosSelModel = new SelectionModel<IvConfirmados>(true, []);
  }

  dupVotosConfirmadosRows() {
    const count = this.vConfirmadosSelModel.selected.length;
    if (count === 0) {
      this.translate.get('amns.emisor.tabla.seleccionvacia').subscribe(trans => {
        this.dialog.open(DialogBoxComponent, {  // width: '400px',
          data: { type: 'warn', text: trans}
        });
      });
    } else {
      this.translate.get('amns.emisor.tabla.duplicar.warning').subscribe(trans => {
        const dialogRef = this.dialog.open(DialogBoxComponent, {  // width: '400px',
          data: { type: 'ask', text: trans}
        });
        this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
          if ( !(result === undefined) && result === 'OK' ) {
            this.vConfirmadosSelModel.selected.forEach(item => {
              const row = Object.assign({}, this.vConfirmadosDS.data.find(d => d === item));
              this.vConfirmadosDS.data.push(row);
            });
            this.vConfirmadosDS = new MatTableDataSource<IvConfirmados>(this.vConfirmadosDS.data);
            this.vConfirmadosSelModel = new SelectionModel<IvConfirmados>(true, []);
          }
          if (this.afterCloseSubscribe ) {
            this.afterCloseSubscribe.unsubscribe();
          }
        });
      });
    }
  }

  delVotosConfirmadosRows() {
    const count = this.vConfirmadosSelModel.selected.length;
    if (count === 0) {
      this.translate.get('amns.emisor.tabla.seleccionvacia').subscribe(trans => {
        this.dialog.open(DialogBoxComponent, {  // width: '400px',
          data: { type: 'warn', text: trans}
        });
      });
    } else {
      this.translate.get('amns.emisor.tabla.borrar.warning').subscribe(trans => {
        const dialogRef = this.dialog.open(DialogBoxComponent, {  // width: '400px',
          data: { type: 'ask', text: trans}
        });
        this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
          if ( !(result === undefined) && result === 'OK' ) {
            this.vConfirmadosSelModel.selected.forEach(item => {
              const index: number = this.vConfirmadosDS.data.findIndex(d => d === item);
              this.vConfirmadosDS.data.splice(index, 1);
            });
            this.vConfirmadosDS = new MatTableDataSource<IvConfirmados>(this.vConfirmadosDS.data);
            this.vConfirmadosSelModel = new SelectionModel<IvConfirmados>(true, []);
          }
          if (this.afterCloseSubscribe ) {
            this.afterCloseSubscribe.unsubscribe();
          }
        });
      });
    }
  }

  savePub(event: IeventPublication) {
    this.currentpub = event.item;
    this.itemSel = null;
    this.fieldSel = null;
    if (this.currentpub) {
       // Se guarda el resumen ejecutivo.
      this.http.post('saveresumenejecutivo', {pubid: this.currentpub.pubid, resumen: this.dataResumenEjecutivo},
        (data) => {
          if (data && data.coderror === 'OK') {
            // Se guarda el sentido del voto.
            if (this.sVotoDS) {
              this.http.post('savesentidovoto', {pubid: this.currentpub.pubid, sentidovoto: this.sVotoDS.data,
                                                  disclaimer: this.disclaimerSentidoVoto},
              (data2) => {
                if (data2 && data2.coderror === 'OK') {
                  // Se guardan los votos confirmados.
                  if (this.vConfirmadosDS && this.vConfirmadosDS.data) {
                    for (const x of this.vConfirmadosDS.data) {
                      x.titulares = x.titulares_text.split('\n');
                    }
                    const datosConfirmados = {
                        votos: this.vConfirmadosDS.data,
                        totalshares: this.vConfirmadosTotalShares,
                        totalporc: this.vConfirmadosTotalSharesPorc,
                        totalcap: this.vConfirmadosTotalCap,
                        totalcapporc: this.vConfirmadosTotalCapPorc
                    };
                    this.http.post('saveconfirmacion', {pubid: this.currentpub.pubid, datosconfirmados: datosConfirmados,
                                                        disclaimer: this.disclaimerConfirmados},
                      (data3) => {
                        if (data3 && data3.coderror === 'OK') {
                          this.translate.get('amns.emisor.borrador.saved').subscribe(trans => {
                            this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: trans} });
                          });
                        } else {
                          this.translate.get('amns.emisor.borrador.saved.error').subscribe(trans => {
                            this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: trans + ' [ERROR: Votos Confirmados]'} });
                          });
                        }
                      });
                  } else {
                    this.translate.get('amns.emisor.borrador.saved').subscribe(trans => {
                      this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: trans} });
                    });
                  }
                } else {
                  this.translate.get('amns.emisor.borrador.saved.error').subscribe(trans => {
                    this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: trans + ' [ERROR: Sentido de Voto]'} });
                  });
                }
              });
            } else {
              this.translate.get('amns.emisor.borrador.saved').subscribe(trans => {
                this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: trans} });
              });
            }

          } else {
            this.translate.get('amns.emisor.borrador.saved.error').subscribe(trans => {
              this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: trans + ' [ERROR: Resumen Ejecutivo]'} });
            });
          }
        });
      }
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
      if (this.currentpub.pubid === 'borrador') {
        this.translate.get('anms.emisor.quorum-proyection.saveuploadfile', {}).subscribe((res: string) => {
            this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res} });
        });
      } else {
        const formDataParam = new FormData();
        formDataParam.append('custodiofile', this.fileSelected, this.fileSelected.name);
        formDataParam.append('typeInfo', 'vote-advance');
        formDataParam.append('pubid', this.currentpub.pubid);
        this.http.post('uploadDocument', formDataParam,
          (data) => {
            this.getInformes(this.currentpub.pubid);
            if (data && data.coderror === 'OK') {
              this.translate.get('anms.emisor.vote-advance.sendok', {}).subscribe((res2: string) => {
                this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res2} });
              });
            } else if (data && data.msgerror !== '') {
                this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: data.msgerror} });
            } else {
              this.translate.get('anms.emisor.vote-advance.sendnok', {}).subscribe((res2: string) => {
                this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res2} });
              });
            }
            this.fileSelected = null;
        });
      }
    }
}
