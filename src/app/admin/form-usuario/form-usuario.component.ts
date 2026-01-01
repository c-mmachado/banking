import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';

import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { HttpRequestService } from '../../core/http-request.service';

import { BankingSessionService, ISession } from '../../core/banking-session.module';

import { DatosUsuarioComponent } from '../datos-usuario/datos-usuario.component';
import { PermitsComponent } from '../permits/permits.component';

@Component({
  selector: 'app-form-usuario',
  templateUrl: './form-usuario.component.html',
  styleUrls: ['./form-usuario.component.scss']
})
export class FormUsuarioComponent implements OnInit, OnDestroy {
  step = 0; // para el acordion abierto de inicio
  dataSession: ISession = null; // datos de session
  sessionObserver$ = null; // para detectar cambio de idioma

  useridSelected: string = null;
  msgform = '';
  msgformSucess = '';

  @ViewChild('datosUsuario') datosUsuario:  DatosUsuarioComponent;
  @ViewChild('permits') permits:  PermitsComponent;

  constructor(
    private session: BankingSessionService,
    private rutaActiva: ActivatedRoute,
    private router: Router,
    private httpBanking: HttpRequestService,
    private http: HttpClient
  ) {}

  ngOnInit() {
    this.dataSession = this.session.init();
    let locale = this.session.getLanguageLocaleSelected(); // "es-ES";
    this.useridSelected = this.rutaActiva.snapshot.paramMap.get('userid');
    this.datosUsuario.initForm();

    // se cambia idioma - actualiza formatos de fechas
    this.sessionObserver$ = this.session.getData().subscribe( (data) =>  {
      locale = this.session.getLanguageLocaleSelected();
      this.datosUsuario.getInfoUsuario(this.useridSelected, locale);
    });

  }

  ngOnDestroy() {
    this.sessionObserver$.unsubscribe();
  }

  changeUserRol(eventInfo) {
    // const userid = this.datosUsuario.usuarioForm.get("userid").value;
    if (eventInfo.reload) {
      this.permits.refreshPermits( eventInfo.userid, eventInfo.rol);
    } else {
      this.permits.changeVisibleColumns(eventInfo.rol);
    }
  }

  updateMsgform(eventInfo: string) { // actualiza msg de erro en el html
    this.msgform = eventInfo;
  }

  save() {
    const param = {
      userid : this.datosUsuario.usuarioForm.get('userid').value,
      tiporol : this.datosUsuario.usuarioForm.value.tiporol,
      rol : this.datosUsuario.usuarioForm.value.rol,
      codigoobj : this.datosUsuario.usuarioForm.value.codigoobj,
      name : this.datosUsuario.usuarioForm.value.name,
      nif : this.datosUsuario.usuarioForm.value.nif,
      email : this.datosUsuario.usuarioForm.value.email,
      isLocked : this.datosUsuario.usuarioForm.value.isLocked,
      isActivo : this.datosUsuario.usuarioForm.value.isActivo,
      permits: this.permits.itensPermisosFormGroup.get('itemsPermisosFormArray').value
    };
    console.log(param);
    // poner servicio que save del usuario
    const observable = this.http.post(this.httpBanking.urlService + 'genericoOK', param);
    observable.subscribe(
      (data: any) => {
        this.msgform = data.msg;
        if ( !(data.coderror === undefined) && data.coderror === 'OK') {
          this.msgformSucess = 'Datos de usuario actualizados';
          setTimeout( () => {this.msgformSucess = ''; }, 2000); // this.router.navigate(['usuarios',param.userid]);
        }
    });
  }

  changepwd() {
    const param = {
      userid : this.datosUsuario.usuarioForm.value.userid
    };
    // poner servicio que changepwd del usuario
    const observable = this.http.post(this.httpBanking.urlService + 'genericoOK', param);
    observable.subscribe(
      (data: any) => {
        this.msgform = data.msg;
        if ( !(data.coderror === undefined) && data.coderror === 'OK') {
          this.msgformSucess = 'Enviado correio con instruciones de cambio de contraseña';
          setTimeout( () => {this.msgformSucess = ''; }, 2000);
        }
    });
  }

  back() {
    this.router.navigate(['usuarios']);
  }
}
