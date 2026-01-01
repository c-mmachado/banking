import { Component, Output, OnInit, OnDestroy, EventEmitter} from '@angular/core';
import { FormBuilder, FormGroup, Validators, ValidationErrors, ValidatorFn, AbstractControl } from '@angular/forms';

import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { HttpRequestService } from '../../core/http-request.service';

import { BankingSessionService, ISession } from '../../core/banking-session.module';

@Component({
  selector: 'app-datos-usuario',
  templateUrl: './datos-usuario.component.html',
  styleUrls: ['./datos-usuario.component.scss']
})
export class DatosUsuarioComponent implements OnInit, OnDestroy {
  dataSession: ISession = null; // datos de session
  useridSelected: string = null;

  usuarioForm: FormGroup = null;

  @Output() changeUserRol: EventEmitter<any> = new EventEmitter<any>();
  @Output() updateMsgform: EventEmitter<any> = new EventEmitter<any>();

  constructor(
    private session: BankingSessionService,
    private rutaActiva: ActivatedRoute,
    private httpBanking: HttpRequestService,
    private http: HttpClient,
    private formBuilder: FormBuilder
  ) {}

  ngOnInit() {
    this.dataSession = this.session.init();
  }

  ngOnDestroy() {
  }

  initForm() {
    const locale = this.session.getLanguageLocaleSelected(); // "es-ES";
    this.useridSelected = this.rutaActiva.snapshot.paramMap.get('userid');
    this.usuarioForm = this.formBuilder.group({ // form del agrupador de voto
      userid : ['', [Validators.required, Validators.maxLength(8)]],
      tiporol: ['P', [Validators.required]],
      rol: ['CUS'],
      codigoobj: ['', [Validators.required, Validators.maxLength(5)]],
      name: ['', [Validators.required, Validators.maxLength(500)]],
      nif: ['', [Validators.required, Validators.maxLength(40)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
      emailcpy: ['', [Validators.required, Validators.email, this.invalidEmail(), Validators.maxLength(100)]],
      isBloqueado: [false],
      isActivo: [true],
      fechaAlta: [{value: '', disabled: true}, Validators.required],
      fechaCaducidad: [{value: '', disabled: true}, Validators.required],
      fechaUltimoAceso: [{value: '', disabled: true}, Validators.required],
      fechaBloqueio: [{value: '', disabled: true}, Validators.required],
      fechaBaja: [{value: '', disabled: true}, Validators.required]
    }, { validators: this.invalidEmailcpy });

    if ( this.useridSelected === 'new') {
      this.updatePermitsCommon('CUS', true);
    } else {
      this.usuarioForm.get('userid').disable();
      this.getInfoUsuario(this.useridSelected, locale);
    }
  }

  getInfoUsuario(userid: string, locale: string) {
    const options = { year: 'numeric', month: 'numeric', day: 'numeric' }; // para fechas

    const observable = this.http.post(this.httpBanking.urlService + 'usuarios', {userid: userid});
    observable.subscribe( (data: any) => {
      this.updateMsgform.emit(data.msg); // this.msgform = data.msg;

      if ( !(data.coderror === undefined) && data.coderror === 'OK') {

        this.usuarioForm.get('userid').setValue(data.users[0].userid);
        this.usuarioForm.get('tiporol').setValue(data.users[0].tiporol);
        this.usuarioForm.get('rol').setValue(data.users[0].rol);
        this.usuarioForm.get('codigoobj').setValue(data.users[0].codigoobj);
        this.usuarioForm.get('name').setValue(data.users[0].name);
        this.usuarioForm.get('nif').setValue(data.users[0].nif);
        this.usuarioForm.get('email').setValue(data.users[0].email);
        this.usuarioForm.get('emailcpy').setValue(data.users[0].email);
        this.usuarioForm.get('isBloqueado').setValue(data.users[0].isLocked);
        this.usuarioForm.get('isActivo').setValue(data.users[0].isActivo);

        let fechaAltaLocale = '';
        if (data.users[0].fechaAlta !== '') {
          const fechaAlta = new Date(data.users[0].fechaAlta);
          fechaAltaLocale = fechaAlta.toLocaleString(locale, options);
        }
        this.usuarioForm.get('fechaAlta').setValue(fechaAltaLocale);

        let fechaCaducidadLocale = '';
        if (data.users[0].fechaCaducidad !== '') {
          const fechaCaducidad = new Date(data.users[0].fechaCaducidad);
          fechaCaducidadLocale = fechaCaducidad.toLocaleString(locale, options);
        }
        this.usuarioForm.get('fechaCaducidad').setValue(fechaCaducidadLocale);

        let fechaUltimoAcesoLocale = '';
        if (data.users[0].fechaUltimoAceso !== '') {
          const fechaUltimoAceso = new Date(data.users[0].fechaUltimoAceso);
          fechaUltimoAcesoLocale = fechaUltimoAceso.toLocaleString(locale, options);
        }
        this.usuarioForm.get('fechaUltimoAceso').setValue(fechaUltimoAcesoLocale);

        let fechaBloqueioLocale = '';
        if (data.users[0].fechaBloqueio !== '') {
          const fechaBloqueio = new Date(data.users[0].fechaBloqueio);
          fechaBloqueioLocale = fechaBloqueio.toLocaleString(locale, options);
        }
        this.usuarioForm.get('fechaBloqueio').setValue(fechaBloqueioLocale);

        let fechaBajaLocale = '';
        if (data.users[0].fechaBaja !== '') {
          const fechaBaja = new Date(data.users[0].fechaBaja);
          fechaBajaLocale =  fechaBaja.toLocaleString(locale, options);
        }
        this.usuarioForm.get('fechaBaja').setValue(fechaBajaLocale);

        this.updatePermitsCommon(data.users[0].rol, true);
      }
    });
  }

  getErrorMessage(formgroup: FormGroup, field: string) {
    if ( formgroup.get(field).hasError('required') ) {
      return 'You must enter a value';
    } else if ( formgroup.get(field).hasError('invalidNumber') ) {
      return 'Invalid number';
    } else if ( formgroup.get(field).hasError('email') ) {
      return 'Invalid email';
    } else if ( formgroup.get(field).hasError('maxlength') ) {
      return 'Invalid max length';
    } else {
      return 'Invalid field';
    }
  }

  invalidEmail(): ValidatorFn {
    return (control: AbstractControl): {[key: string]: any} | null => {
      const invalid = false;
      return invalid ? {'invalidEmail': {value: control.value}} : null;
    };
  }


  invalidEmailcpy: ValidatorFn = (control: FormGroup): ValidationErrors | null => {
    let invalid = false;
    if (this.useridSelected === 'new') {
      invalid = !(control.get('email').value === control.get('emailcpy').value);
    }
    return invalid ? { 'invalidEmailcpy': true } : null;
  }

  changeUserRolEventEmiter(event) { // reaciona al cambio de rol el el form
    this.updatePermitsCommon(event.value, false);
  }

  updatePermitsCommon(rol: string, reload: boolean) {
    const eventInfo = {
      userid : this.usuarioForm.get('userid').value,
      rol : rol,
      reload: reload // true vuelve a recargar permits
    };
    this.changeUserRol.emit(eventInfo);
  }
}
