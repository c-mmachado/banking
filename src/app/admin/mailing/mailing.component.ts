import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { HttpRequestService } from '../../core/http-request.service';
import { MatDialog, MatPaginator, MatTableDataSource, MatSort, MatOption } from '@angular/material';

import { BankingSessionService, ISession } from '../../core/banking-session.module';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';

import { Observable } from 'rxjs';

import { IMeeting } from '../../bankingAccess/meetings/meetings.model';
import { TranslateService } from '@ngx-translate/core';

interface IMailing {
    userid: string;
    mailingid: string;
    juntaid: string;
    name?: string;
    accion: string;
    email: string;
    apartado: string;
}

@Component({
  selector: 'app-mailing',
  templateUrl: './mailing.component.html',
  styleUrls: ['./mailing.component.scss']
})
export class MailingComponent implements OnInit, OnDestroy  {
    dataSession: ISession =  null;
    msgform = '';
    msgformSucess = '';
    useridSelected: string = null;
    userSelectedInfo: any = null;

    afterCloseSubscribe = null; // dialog box

    formFiltroYAlta: FormGroup = this.formBuilder.group({
        tipojunta : ['JG', [Validators.required]],
        junta : ['', [Validators.required]],
        apartado : ['PARA', [Validators.required]],
        accion : ['', [Validators.required]],
        email : ['', [Validators.required, Validators.email, Validators.maxLength(100)]]
    });

    textJunta = ''; // texto de la junta eligida

    displayedColumns = ['name', 'accion', 'email', 'apartado', 'opciones'];
    mailingList: IMailing [] = [];
    mailingSource: MatTableDataSource<IMailing>;

    tipoUsuarios = '';

    resultsLength = 0;
    @ViewChild(MatPaginator) paginator: MatPaginator;
    @ViewChild(MatSort) sort: MatSort;

    meetings: IMeeting[] = [];

    constructor(
        private session: BankingSessionService,
        private rutaActiva: ActivatedRoute,
        private router: Router,
        private dialog: MatDialog,
        private httpBanking: HttpRequestService,
        private http: HttpClient,
        private formBuilder: FormBuilder,
        private translate: TranslateService
    ) {}

    ngOnInit() {
        this.dataSession = this.session.init();
        this.useridSelected = this.rutaActiva.snapshot.paramMap.get('userid');

        this.formFiltroYAlta.get('junta').disable();

        this.getUserInfo(this.useridSelected);

        this.getMailing(this.useridSelected);
        this.getJuntas();

    }

    ngOnDestroy() {
        if (this.afterCloseSubscribe ) {
          this.afterCloseSubscribe.unsubscribe();
        }
    }

    getMailing(userid: string): Observable<{}> {
        const observable = this.http.post(this.httpBanking.urlService + 'mailing', {userid: userid});
        observable.subscribe( (data: any) => {
            this.msgform = data.msg;
            if ( !(data.coderror === undefined) && data.coderror === 'OK') {
                this.mailingList = data.mailing.slice(0);
                this.mailingSource = new MatTableDataSource<IMailing>(this.mailingList);

                this.mailingSource.paginator = this.paginator;
                this.mailingSource.sort = this.sort;
                this.resultsLength =  this.mailingList.length;

                this.mailingSource.filterPredicate =
                (dataMail: IMailing, filtersJson: string) => {
                    const matchFilter = [];
                    const filters = JSON.parse(filtersJson);

                    filters.forEach(filter => {
                        const val = dataMail[filter.id] === null ? '' : dataMail[filter.id];
                        matchFilter.push(val.toLowerCase().includes(filter.value.toLowerCase()));
                    });
                    return matchFilter.every(Boolean);
                };
            }
        });

        return observable;
    }

    getJuntas(): Observable<{}> {
        const observable = this.http.post(this.httpBanking.urlService + 'juntas', {});
        observable.subscribe(
            (data: any) => {
                if (!data || ! data.juntas) {
                    this.msgform = 'Http response data undefined';
                } else  if (data.coderror !== 'OK') {
                    this.msgform = 'An unexpected error has occurred';
                } else {
                    this.meetings = data.juntas.slice(0);
                }
            },
            (err: HttpErrorResponse) => {
                this.msgform = err.message;
            }
        );
        return observable;
    }

    getUserInfo(userid: string) {
        this.userSelectedInfo = null;
        const params = {userid: userid};

        const observable = this.http.post(this.httpBanking.urlService + 'usuarios', params);
        observable.subscribe( (data: any) => {
            this.msgform = data.msg;
            if ( !(data.coderror === undefined) && data.coderror === 'OK') {
                this.userSelectedInfo = data.users[0];
                if (this.userSelectedInfo.rol === 'EMI') {
                  this.formFiltroYAlta.get('accion').setValue('JUNTA');
                }
            }
        });
    }

    applyFilter() { // filterValue: string
        // this.mailingSource.filter = filterValue.trim().toLowerCase();
        const tableFilters = [];
        tableFilters.push({
          id: 'email',
          value: this.formFiltroYAlta.get('email').value
        }, {
            id: 'accion',
            value: this.formFiltroYAlta.get('accion').value
        });

        this.mailingSource.filter = JSON.stringify(tableFilters);
        if (this.mailingSource.paginator) {
          this.mailingSource.paginator.firstPage();
        }
    }

    clearFilter() {
        this.mailingSource.filter = JSON.stringify([]);
        if (this.mailingSource.paginator) {
          this.mailingSource.paginator.firstPage();
        }
    }

    selectTipoJunta(event: any) {
        if (event.value === 'JG') {
            this.formFiltroYAlta.get('junta').disable();
            this.formFiltroYAlta.get('junta').setValue('');
            this.textJunta = '';
        } else {
            this.formFiltroYAlta.get('junta').enable();
        }
    }

    selectJunta(event: any) {
        this.textJunta = (event.source.selected as MatOption).viewValue;
    }

    selectApartado(event: any) {
    }

    alta() {
        const newitem: IMailing = {
            userid : this.userSelectedInfo.userid,
            mailingid : performance.now().toString(),
            juntaid : this.formFiltroYAlta.get('junta').value,
            // name : this.textJunta,
            accion : this.formFiltroYAlta.get('accion').value,
            email : this.formFiltroYAlta.get('email').value,
            apartado : this.formFiltroYAlta.get('apartado').value
        };
        console.log(newitem);
        // poner servicio que anade mailing
        const observable = this.http.post(this.httpBanking.urlService + 'genericoOK', newitem);
        observable.subscribe(
          (data: any) => {
            this.msgform = data.msg;
            if ( !(data.coderror === undefined) && data.coderror === 'OK') {
              this.msgformSucess = 'Datos de mailing actualizados';
              newitem.name = this.textJunta;
              this.mailingSource.data.push(newitem);
              this.mailingSource.data =  this.mailingSource.data.slice(0);

              this.clearFilter();

              setTimeout( () => {this.msgformSucess = ''; }, 2000);
            }
        });
    }

    drop(element: IMailing) {
        const item = {
            mailingId : element.mailingid
        };
        this.translate.get('anms.dialog.confirmdeleteItem').subscribe(trans => {
          const dialogRef = this.dialog.open(DialogBoxComponent, {  // width: '400px',
              data: { type: 'ask', text: trans}
          });
          this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
              if ( !(result === undefined) && result === 'OK' ) {
                  // poner servicio que borra mailing
                  const observable = this.http.post(this.httpBanking.urlService + 'genericoOK', item);
                  observable.subscribe(
                      (data: any) => {
                        this.msgform = data.msg;
                        this.msgform = data.msg;
                        if ( !(data.coderror === undefined) && data.coderror === 'OK') {
                          this.msgformSucess = 'Datos de mailing actualizados';
                          for (let i = 0; i <  this.mailingSource.data.length; i++) {
                              if ( this.mailingSource.data[i].mailingid === element.mailingid) {
                                  this.mailingSource.data.splice(i, 1);
                                  this.mailingSource.data =  this.mailingSource.data.slice(0);
                                  break;
                              }
                          }
                          setTimeout( () => {this.msgformSucess = ''; }, 2000);
                        }
                  });
              }
              if ( this.afterCloseSubscribe ) {
                this.afterCloseSubscribe.unsubscribe();
              }
          });
        });
    }

    back() {
        this.router.navigate(['usuario-mailing']);
    }
}
