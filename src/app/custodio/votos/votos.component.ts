import { Component, OnInit, AfterContentInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { FormBuilder, FormArray, FormGroup, Validators, ValidationErrors, ValidatorFn, AbstractControl } from '@angular/forms';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { MatDialog } from '@angular/material';
import { TranslateService } from '@ngx-translate/core';

import { HttpRequestService} from '../../core/http-request.service';
import { BankingSessionService, ISession } from '../../core/banking-session.module';
import { IMeeting } from '../../bankingAccess/meetings/meetings.model';
import { ICustomer } from '../customers/customers.model';
import { invalidNumber } from '../../core/number.service';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';

@Component({
  selector: 'app-votos',
  templateUrl: './votos.component.html',
  styleUrls: ['./votos.component.scss'],
  animations: [
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})
export class VotosComponent implements OnInit, AfterContentInit {
  meeting: IMeeting; // header
  customer: ICustomer; // header
  modoCreacion = false;
  custodioId = ''; // custodio correspondente a los datos
  votos: [any] = null; // array de votos cargado por http
  figuraParticipacionSelected = '';
  afterCloseSubscribe = null; // handler del dialog box

  votacionForm: FormGroup = this.formBuilder.group({ // array de votaciones
    itemsVotacionForm: this.formBuilder.array([])
  });

  itemsVotacion = this.votacionForm.get('itemsVotacionForm') as FormArray;

  votosForm = this.formBuilder.group({ // form del agrupador de voto
    entity : [{value: 0, disabled: true}, [Validators.required, Validators.minLength(4)]],
    refere : [{value: 0, disabled: true}, Validators.required],
    num : [{value: 0, disabled: true}, Validators.required],
    shareholdername :  [{value: '', disabled: true}, Validators.required],
    figuraParticipacion : [{value: ''}, Validators.required],
    shares : [0, [Validators.required, this.invalidVotacion(this.votacionForm)]]
  });

  representanteForm = this.formBuilder.group({ // form para datos del representante
    nbrepresentante : ['', Validators.required],
    nifrepresentante : ['', Validators.required],
    nametarjeta : ['']
  });

  constructor(
    private location: Location,
    private rutaActiva: ActivatedRoute,
    private http: HttpRequestService,
    private session: BankingSessionService,
    private formBuilder: FormBuilder,
    private dialog: MatDialog,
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
    this.votosForm.get('figuraParticipacion').valueChanges.subscribe(selectedFigura => this.figuraParticipacionSelected = selectedFigura);
  }

  ngAfterContentInit() {
    this.getVotos();
  }

  getVotos() {
    let entityId = this.rutaActiva.snapshot.paramMap.get('entity');
    let refereId = this.rutaActiva.snapshot.paramMap.get('refere');
    let numId = parseInt(this.rutaActiva.snapshot.paramMap.get('num'), 10);
    const sessionData = this.session.get() as ISession;

    if (entityId === '0' && refereId === '0') {
      entityId = '';
      refereId = '';
      numId = 1;
      if (sessionData.aplica === 'CUS') {
        entityId = this.session.get().cdobjeto;
        this.votosForm.get('entity').disable();
      } else {
        this.votosForm.get('entity').enable();
      }
      this.votosForm.get('refere').enable();
      this.votosForm.get('shareholdername').enable();
      this.modoCreacion = true;
    } else {
      this.modoCreacion = false;
    }
    this.votosForm.controls.entity.setValue(entityId);
    this.votosForm.controls.refere.setValue(refereId);
    this.votosForm.controls.num.setValue(numId);

    this.http.post('tarjetas', {},
      (data) => {
        if (!(data.coderror === undefined) && data.coderror === 'OK') {
          for (let i = 0; i < data.tarjetas.length; i++) {
           if (data.tarjetas[i].entity === entityId &&
                data.tarjetas[i].refere === refereId &&
                data.tarjetas[i].num === numId) {
                  this.votosForm.controls.shareholdername.setValue(data.tarjetas[i].name);
                  this.votosForm.controls.shares.setValue(data.tarjetas[i].shares);
                  this.votosForm.controls.figuraParticipacion.setValue(data.tarjetas[i].voteType);
                  this.representanteForm.controls.nametarjeta.setValue(data.tarjetas[i].nametarjeta);
                  this.representanteForm.controls.nbrepresentante.setValue(data.tarjetas[i].nbrepresentante);
                  this.representanteForm.controls.nifrepresentante.setValue(data.tarjetas[i].nifrepresentante);
            }
          }

          this.http.post('votos', {entity : entityId, refere: refereId, num: numId, isnew: this.modoCreacion},
          (data2) => {
            if (!(data2.coderror === undefined) && data2.coderror === 'OK') {
              this.custodioId = data2.custodioid;
              this.getInfoHeader(this.custodioId);
              this.votos =  data2.votos;
              for (let i = 0; i < this.votos.length; i++) {
                this.addItem(this.votos[i]);
              }
              if (this.meeting.perms.indexOf('SAVE') < 0 || this.meeting.confirmed || this.meeting.over) {
                this.disableAll();
              }
            }
          });
        }
      });
  }

  disableAll() {
      this.votosForm.get('entity').disable();
      this.votosForm.get('refere').disable();
      this.votosForm.get('num').disable();
      this.votosForm.get('shareholdername').disable();
      this.votosForm.get('figuraParticipacion').disable();
      this.votosForm.get('shares').disable();

      const elem = this.itemsVotacion;
      for (const control of elem.controls) {
        control.get('tofor').disable();
        control.get('against').disable();
        control.get('abstain').disable();
        control.get('white').disable();
        control.get('itemErrorMsg').disable();
      }
  }

  getInfoHeader(custodioid: string) {
    this.http.post('custodios', { custodioid : custodioid},
    (data) => {
      if (data && data.coderror === 'OK') {
        if (data.custodios.length === 0) {
          this.customer = data.custodios[0];
        }
      }
    });
  }

  createItem(data: any): FormGroup {
    return this.formBuilder.group({
      itemId : data ? data.itemId : '',
      item : data ? data.item : '',
      description : data ? data.desc : '',
      tofor : [data ? data.tofor : '', [invalidNumber()]],
      against : [data ? data.against : '', [invalidNumber()]],
      abstain : [data ? data.abstain : '', [invalidNumber()]],
      white : [data ? data.white : '', [invalidNumber()]],
      itemErrorMsg: ''
    }, { validators: this.invalidVotacionOld });
  }

  addItem(data: any): void {
    this.itemsVotacion.push(this.createItem(data));
  }

  getErrorMessage(formgroup: FormGroup, field: string) {
    if ( formgroup.get(field).hasError('required') ) {
      return 'You must enter a value';
    } else if ( formgroup.get(field).hasError('invalidNumber') ) {
      return 'Invalid number';
    } else if ( formgroup.get(field).hasError('invalidVotacion') ) {
      return 'Invalid votacion';
    } else {
      return 'Invalid field';
    }
  }

  invalidVotacion(votacionForm: FormGroup): ValidatorFn {
    return (control: AbstractControl): {[key: string]: any} | null => {
      const items = this.itemsVotacion;
      const invalid = false;
      for (const item of items.controls) {
        this.validateItemVoto(item as FormGroup, control.value);
      }
      return invalid ? {'invalidVotacion': {value: control.value}} : null;
    };
  }


  validateTotalSharesPerItem(item: FormGroup) {
    const shares = this.votosForm.controls.shares.value;
    this.validateItemVoto(item, shares);
  }

  validateItemVoto(item: FormGroup, shares: number) {
    const forvalue = parseInt(item.controls.tofor.value, 10);
    const againstvalue = parseInt(item.controls.against.value, 10);
    const abstainvalue = parseInt(item.controls.abstain.value, 10);
    const whitevalue = parseInt(item.controls.white.value, 10);
    try {
      if (forvalue + againstvalue + abstainvalue + whitevalue - shares !== 0) {
         throw Error('Invalid total of shares');
      }
      item.controls.itemErrorMsg.setValue('');
    } catch (e) {
      item.controls.itemErrorMsg.setValue(e);
    }
  }

  invalidVotacionOld: ValidatorFn = (control: FormGroup): ValidationErrors | null => {
    const invalid = true;
    return invalid ? { 'invalidVotacion': true } : null;
  }

  allTofor() {
    const shares = this.votosForm.controls.shares.value;
    for (const control of this.itemsVotacion.controls) {
      control.get('tofor').setValue(shares);
      control.get('against').setValue(0);
      control.get('abstain').setValue(0);
      control.get('white').setValue(0);
      control.get('itemErrorMsg').setValue('');
    }
  }

  allToAgainst() {
    const shares = this.votosForm.controls.shares.value;
    for (const control of this.itemsVotacion.controls) {
      control.get('tofor').setValue(0);
      control.get('against').setValue(shares);
      control.get('abstain').setValue(0);
      control.get('white').setValue(0);
      control.get('itemErrorMsg').setValue('');
    }
  }

  allToAbstain() {
    const shares = this.votosForm.controls.shares.value;
    for (const control of this.itemsVotacion.controls) {
      control.get('tofor').setValue(0);
      control.get('against').setValue(0);
      control.get('abstain').setValue(shares);
      control.get('white').setValue(0);
      control.get('itemErrorMsg').setValue('');
    }
  }

  allToWhite() {
    const shares = this.votosForm.controls.shares.value;
    for (const control of this.itemsVotacion.controls) {
      control.get('tofor').setValue(0);
      control.get('against').setValue(0);
      control.get('abstain').setValue(0);
      control.get('white').setValue(shares);
      control.get('itemErrorMsg').setValue('');
    }
  }

  resetAllToFor() {
    const shares = this.votosForm.controls.shares.value;
    let i = 0;
    for (const control of this.itemsVotacion.controls) {
      control.get('tofor').setValue(this.votos[i].tofor);
      control.get('against').setValue(this.votos[i].against);
      control.get('abstain').setValue(this.votos[i].abstain);
      control.get('white').setValue(this.votos[i].white);
      i++;
    }
  }

  isDataValid(): boolean {
    return  this.votosForm.invalid ||
            this.figuraParticipacionSelected === '' ||
            (this.figuraParticipacionSelected === 'REP' && this.representanteForm.invalid);
  }

  save() {
      if (this.getValidation()) {
        const entityId = this.votosForm.controls.entity.value;
        const refereId = this.votosForm.controls.refere.value;
        const nbcliente = this.votosForm.controls.shareholdername.value;
        const numId = this.votosForm.controls.num.value;
        const shares = this.votosForm.controls.shares.value;
        const votos = this.itemsVotacion.value;
        const tipovoto = this.votosForm.controls.figuraParticipacion.value;
        const nbrepresentante = this.representanteForm.controls.nbrepresentante.value;
        const nifrepresentante = this.representanteForm.controls.nifrepresentante.value;
        const nametarjeta = this.representanteForm.controls.nametarjeta.value;

        this.http.post('savevotes',
          {entity : entityId, refere: refereId, num: numId, nbcliente: nbcliente, shares: shares, nametarjeta: nametarjeta,
          votos: votos, tipovoto: tipovoto, nbrepresentante: nbrepresentante, nifrepresentante: nifrepresentante,
          isnew: this.modoCreacion},
        (data) => {
          if (data && data.coderror === 'OK') {
            this.translate.get('anms.votos.saved.ok').subscribe((res: string) => {
              const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
              this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
                  this.back();
              });
            });
          } else {
            this.translate.get('anms.votos.saved.nok').subscribe((res: string) => {
              const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res }});
            });
          }
        });
      }
  }

  getValidation(): boolean {
    if (this.figuraParticipacionSelected === 'REP') {
      return true;
    } else {
      let item = 0;
      const shares = parseInt(this.votosForm.controls.shares.value, 10);
      for (const control of this.itemsVotacion.controls) {
        const itemnum = control.get('item').value;
        const forvalue = parseInt(control.get('tofor').value, 10);
        const against = parseInt(control.get('against').value, 10);
        const abstain = parseInt(control.get('abstain').value, 10);
        const white = parseInt(control.get('white').value, 10);
        if (forvalue + against + abstain + white - shares !== 0) {
          item = itemnum;
          break;
        }
      }
      if (item > 0) {
        this.translate.get('anms.votos.sumerror', {itemnum: item}).subscribe((res: string) => {
          this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res }});
          return false;
        });
      } else {
          return true;
      }
    }
  }

  back() {
    this.location.back();
  }

}
