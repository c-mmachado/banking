import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, Renderer2} from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { TranslateService } from '@ngx-translate/core';

import { HttpRequestService} from '../../core/http-request.service';
import { BankingSessionService } from '../../core/banking-session.module';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';

export interface IitemPublicado {
    pubid: string;
    date: Date;
    time: string;
    title: string;
    comments: string;
    typeInfo?: string;
    sendmail?: boolean;
    subject?: string;
    content?: string;
    idioma?: string;
}

export interface IeventPublication {
    typeInfo: string;
    item: IitemPublicado;
    esBorrador: boolean;
}

@Component({
    selector: 'app-subheader-emisor',
    templateUrl: './subheader-emisor.component.html',
    styleUrls: ['./subheader-emisor.component.scss'],
    animations: [
      trigger('detailExpand', [
        state('collapsed', style({ height: '0px', minHeight: '0', display: 'none' })),
        state('expanded', style({ height: '*' })),
        transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
      ])
    ]
})
export class SubheaderEmisorComponent implements OnInit, OnDestroy {
    afterCloseDialog = null; // handler del dialog box
    dataSession = null;
    esBorrador = false;

    borrador: IitemPublicado;
    publicationsList: IitemPublicado[];
    publicationsCount = 0;
    listShown = false;
    currentPub: IitemPublicado = null;

    copyDraft = false;

    @Input() typeInfo: string;
    @Output() save: EventEmitter<any> = new EventEmitter<any>(); // para llamar public del padre
    @Output() changed: EventEmitter<any> = new EventEmitter<any>(); // para llamar public del padre
    @Output() load: EventEmitter<any> = new EventEmitter<any>(); // para llamar public del padre

    dateInput: string;

    constructor(
        private sessionService: BankingSessionService,
        private http: HttpRequestService,
        private router: Router,
        private rutaActiva: ActivatedRoute,
        private dialog: MatDialog,
        private translate: TranslateService
    ) { }

    ngOnInit() {
        this.dataSession = this.sessionService.init();
        this.loadPublicaciones();
        this.copyDraft =  (this.typeInfo === 'quorum-projection') ||
                          (this.typeInfo === 'vote-advance') ;
    }

    ngOnDestroy() {
        if (this.afterCloseDialog) {
          this.afterCloseDialog.unsubscribe();
        }
    }


    loadPublicaciones() {
      this.esBorrador = false;
      this.http.post('listpublications', {typeInfo: this.typeInfo},
          (data) => {
          if (data && data.coderror === 'OK') {
              this.publicationsList = data.publicaciones;
              this.borrador = data.borrador;
              this.publicationsCount = this.publicationsList.length;
              if (this.publicationsCount > 0) {
                this.currentPub = this.publicationsList[0]; // last publication
              } else {
                this.translate.get('anms.subheader.nopublications', {}).subscribe((res: string) => {
                  this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
                });
                this.currentPub = null;
              }
              const publicationInfo: IeventPublication = {
                typeInfo: this.typeInfo,
                esBorrador: false,
                item: this.currentPub
              };
              this.changed.emit(publicationInfo);
          } else {
            this.translate.get('anms.subheader.errorpublications', {}).subscribe((res: string) => {
              this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
            });
          }
        });
    }

    clickButton(option: string) {
      if (option === 'borrador') {
        this.selectBorrador();
      } else if (option === 'publicacion') {
        this.listShown = !this.listShown;
      }
    }

    selectBorrador() {
      this.esBorrador = true;
      this.listShown = false;
      if (this.borrador) {
        this.currentPub = this.borrador;
      } else {
        this.currentPub = {pubid: 'borrador', date: null, time: null, title: '', comments: ''};
      }
      const publicationInfo: IeventPublication = {
        typeInfo: this.typeInfo,
        item: this.currentPub,
        esBorrador: true
      };
      this.changed.emit(publicationInfo);
    }

    rellenarBorrador() {
      this.translate.get('amns.emisor.publicacion.loaddata').subscribe(trans => {
        const dialogRef = this.dialog.open(DialogBoxComponent, {
          data: { type: 'ask', text: trans}
        });

        dialogRef.afterClosed().subscribe(result => {
          if ( !(result === undefined) && result === 'OK' ) {
            const publicationInfo: IeventPublication = {
              typeInfo: this.typeInfo,
              esBorrador: true,
              item: this.publicationsList[0]
            };
            this.load.emit(publicationInfo);
          }
        });
      });
    }

    selectPublication(item: IitemPublicado) {
        this.esBorrador = false;
        this.currentPub = item;
        const publicationInfo: IeventPublication = {
          typeInfo: this.typeInfo,
          item: item,
          esBorrador: false
        };
        this.changed.emit(publicationInfo);
    }

    deletePub() {
      this.translate.get('amns.emisor.publicacion.delete').subscribe(trans => {
        const dialogRef = this.dialog.open(DialogBoxComponent, {  // width: '400px',
          data: { type: 'ask', text: trans}
        });
        this.afterCloseDialog = dialogRef.afterClosed().subscribe(result => {
          if (!(result === undefined) && result === 'OK' ) {
            this.http.post('delpub', {pubid: this.currentPub.pubid},
            (data) => {
            if (data && data.coderror === 'OK') {
              this.translate.get('amns.emisor.publicacion.deleted').subscribe(trans2 => {
                const dialogRef2 = this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: trans2} });
                dialogRef2.afterClosed().subscribe( _ => {
                  this.loadPublicaciones();
                });
              });
            } else {
              this.translate.get('amns.emisor.publicacion.deleted.error').subscribe(trans2 => {
                this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: trans2} });
              });
            }
          });
          }
        });
      });
    }

    savePub() {
      this.currentPub.typeInfo = this.typeInfo;
      if (this.esBorrador) {
        this.borrador = this.currentPub;
        this.http.post('savepub', this.currentPub,
        (data) => {
          if (data && data.coderror === 'OK') {
            this.currentPub = data;
            const publicationInfo: IeventPublication = {
              typeInfo: this.typeInfo,
              item: this.currentPub,
              esBorrador: false
            };
            this.save.emit(publicationInfo);
          } else {
            this.translate.get('amns.emisor.borrador.saved.error', {}).subscribe((res: string) => {
              this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res }});
            });
          }
        });
      }
    }

    publishPub() {
      if (!this.currentPub.title) {
        this.translate.get('amns.emisor.borrador.required.title', {}).subscribe((res: string) => {
          this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res }});
        });
      } else if (!this.currentPub.date) {
        this.translate.get('amns.emisor.borrador.required.date', {}).subscribe((res: string) => {
          this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res }});
        });
      } else if (!this.currentPub.time) {
        this.translate.get('amns.emisor.borrador.required.hour', {}).subscribe((res: string) => {
          this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res }});
        });

      } else {

        this.translate.get('amns.emisor.borrador.published.question', {}).subscribe((res: string) => {
          const dialogRef = this.dialog.open(DialogBoxComponent, {
            data: { type: 'publish', text: res}
          });

          this.afterCloseDialog = dialogRef.afterClosed().subscribe(result => {
            if (result !== undefined) {
              this.currentPub.typeInfo =  this.typeInfo;
              this.currentPub.idioma = this.dataSession.idioma;
              if (result === 'OK') {
                this.currentPub.sendmail =  false;
                this.currentPub.subject =  '';
                this.currentPub.content = '';
              } else {
                this.currentPub.sendmail =  true;
                this.currentPub.subject =  result.subject;
                this.currentPub.content = result.content;
              }
              this.http.post('publish', this.currentPub,
              (data) => {
                if (data && data.coderror === 'OK') {
                  this.translate.get('amns.emisor.borrador.published').subscribe(trans => {
                    const dialogRef2 = this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: trans} });
                    dialogRef2.afterClosed().subscribe( _ => {
                      this.loadPublicaciones();
                    });
                  });
                } else {
                  this.translate.get('amns.emisor.borrador.published.error', {}).subscribe((trans: string) => {
                    this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: trans }});
                  });
                }
              });
            }
          });
        });
      }
    }

    back() {
      const juntaid = this.rutaActiva.snapshot.paramMap.get('jid');
      this.router.navigate(['optionsemi/' + juntaid]);
    }
}
