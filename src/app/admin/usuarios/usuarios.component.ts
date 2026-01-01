import { Component, OnInit, OnDestroy, ViewChild, ViewChildren } from '@angular/core';
import { trigger, style, transition, animate, state } from '@angular/animations';
import { Router } from '@angular/router';
import { MatDialog, MatPaginator, MatTableDataSource, MatSort } from '@angular/material';
import { HttpRequestService } from '../../core/http-request.service';

import { BankingSessionService } from '../../core/banking-session.module';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';
import { TranslateService } from '@ngx-translate/core';

export interface IUsuario {
    userid: string;
    icon: string;
    email: string;
    nif: string;
    name: string;
    codigoobj: string;
    isLocked: boolean;
    isActivo: boolean;
    tiporol: string;
    rol: string;
    aplica: string;
    fechaAlta: string;
    fechaCaducidad: string;
    fechaUltimoAceso: string;
    fechaBloqueio: string;
    fechaBaja: string;
}

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.component.html',
  styleUrls: ['./usuarios.component.scss'],
  animations: [
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})
export class UsuariosComponent implements OnInit, OnDestroy {
    dataSession = null;

    displayedColumns = ['icon', 'name', 'email', 'rol', 'opciones'];
    usersList: IUsuario [] = [];
    usersSource: MatTableDataSource<IUsuario>;
    msgform = null;
    seleccionCustodioEmisor = 'CUS';
    tipoUsuarios = '';
    resultsLength = 0;
    afterCloseSubscribe = null;

    @ViewChild(MatPaginator) paginator: MatPaginator;
    @ViewChild(MatSort) sort: MatSort;

    constructor(
        private session: BankingSessionService,
        private router: Router,
        private dialog: MatDialog,
        private http: HttpRequestService,
        private translate: TranslateService
    ) {}

    ngOnInit() {
        this.dataSession = this.session.init();
        if ( this.router.url === '/usuarios') {
            this.tipoUsuarios = 'usuarios';
            this.getUsuarios(null);
        } else if (this.router.url === '/custodio') {
            this.tipoUsuarios = 'custodio';
            this.getUsuarios('CUS');
        } else if (this.router.url === '/gestora') {
            this.tipoUsuarios = 'gestora';
            this.getUsuarios('GES');
        } else if (this.router.url === '/usuario-emisor') {
            this.tipoUsuarios = 'usuario-emisor';
            this.getUsuarios('EMI');
        } else if (this.router.url === '/usuario-mailing') {
            this.tipoUsuarios = 'usuario-mailing';
            this.getUsuarios('CUS');
        } else {
          this.back();
        }
    }

    ngOnDestroy() {
        if (this.afterCloseSubscribe ) {
          this.afterCloseSubscribe.unsubscribe();
        }
    }

    getUsuarios(cdaplica: string) {
      this.http.post('usuarios', {cdaplica: cdaplica},
        (data) => {
            this.msgform = data.msg;
            if (data && data.coderror === 'OK') {
                this.usersList = data.users;
                this.usersSource = new MatTableDataSource<IUsuario>(this.usersList);
                this.usersSource.paginator = this.paginator;
                this.usersSource.sort = this.sort;
                this.resultsLength =  this.usersList.length;
            }
        });
    }

    applyFilter(filterValue: string) {
        this.usersSource.filter = filterValue.trim().toLowerCase();
    }

    add() {
        this.router.navigate(['usuarios', 'new']);
    }

    edit(element: IUsuario) {
        this.router.navigate(['usuarios', element.userid]);
    }

    activar(element: IUsuario) {
        const dialogRef = this.dialog.open(DialogBoxComponent, {  // width: '400px',
            data: { type: 'ask', text: 'Confirma activación de usuario?'}
        });

        this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
            if ( !(result === undefined) && result === 'OK' ) {
                this.activateUser(element, true);
            }
            if (this.afterCloseSubscribe ) {
              this.afterCloseSubscribe.unsubscribe();
            }
        });
    }

    deactivar(element: IUsuario) {
      this.translate.get('anms.dialog.confirmdeleteItem').subscribe(trans => {
        const dialogRef = this.dialog.open(DialogBoxComponent, {  // width: '400px',
            data: { type: 'ask', text: trans}
        });

        this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
            if ( !(result === undefined) && result === 'OK' ) {
                this.activateUser(element, false);
            }
            if ( this.afterCloseSubscribe ) {
              this.afterCloseSubscribe.unsubscribe();
            }
        });
      });
    }

    activateUser(element: IUsuario, stateUser: boolean) {
        const param = {
          userid : element.userid,
          state : state
        };
        // poner servicio que activa/desactiva el usuario
        this.http.post('genericoOK', param,
          (data: any) => {
            this.msgform = data.msg;
            if (data && data.coderror === 'OK') {
                element.isActivo = stateUser; // pone activo/inactivo el usuario
            }
        });
    }


    lock(element: IUsuario) {
        const dialogRef = this.dialog.open(DialogBoxComponent, {  // width: '400px',
            data: { type: 'ask', text: 'Confirma bloqueo de usuario?'}
        });
        this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
            if ( !(result === undefined) && result === 'OK' ) {
                this.lockUser(element, true);
            }
            if ( this.afterCloseSubscribe ) {
              this.afterCloseSubscribe.unsubscribe();
            }
        });
    }

    unlock(element: IUsuario) {
        const dialogRef = this.dialog.open(DialogBoxComponent, {  // width: '400px',
            data: { type: 'ask', text: 'Confirma desbloqueo de usuario?'}
        });
        this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
            if ( !(result === undefined) && result === 'OK' ) {
                this.lockUser(element, false);
            }
            if ( this.afterCloseSubscribe ) {
              this.afterCloseSubscribe.unsubscribe();
            }
        });
    }

    lockUser(element: IUsuario, stateUser: boolean) {
        const param = {
          userid : element.userid,
          state : state
        };
        // poner servicio que desbloquea/bloquea el usuario
        this.http.post('genericoOK', param,
          (data: any) => {
            this.msgform = data.msg;
            if (data && data.coderror === 'OK') {
                element.isLocked = stateUser; // pone lock/unlock el usuario
            }
        });
    }

    select_user(element: IUsuario) {
        if ( this.router.url === '/usuarios') {
          this.router.navigate(['usuarios', element.userid]);
        } else if (this.router.url === '/custodio') {
            this.http.post('setuser', {username: element.userid},
              (data: any) => {
                if (data && data.coderror === 'OK') {
                  this.session.updateUserSubstitution(element.userid, element.aplica);
                  this.router.navigate(['juntas']);
                }
              });
        } else if (this.router.url === '/gestora') {
            this.http.post('setuser', {username: element.userid},
                (data: any) => {
                  if (data && data.coderror === 'OK') {
                    this.session.updateUserSubstitution(element.userid, element.aplica);
                    this.router.navigate(['juntas']);
                  }
                });
        } else if (this.router.url === '/usuario-emisor') {
            this.http.post('setuser', {username: element.userid},
              (data: any) => {
              if (data && data.coderror === 'OK') {
                this.session.updateUserSubstitution(element.userid, element.aplica);
                this.router.navigate(['juntas-emisor']);
              }
            });
        } else if (this.router.url === '/usuario-mailing') {
            this.router.navigate(['mailing', element.codigoobj]);
        } else {
          this.back();
        }
    }

    selectCustodioEmisor(event: any) { // filtro custodio / emisor
        this.getUsuarios(event.value);
    }

    back() {
        this.router.navigate(['admin']);
    }
}
