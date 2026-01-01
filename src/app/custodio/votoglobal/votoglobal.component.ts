import { Component, OnInit } from '@angular/core';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

import { MatDialog } from '@angular/material';
import { TranslateService } from '@ngx-translate/core';
import { FormBuilder, FormArray, FormGroup, Validators, ValidationErrors, ValidatorFn, AbstractControl } from '@angular/forms';

import { HttpRequestService } from '../../core/http-request.service';
import { IMeeting } from '../../bankingAccess/meetings/meetings.model';
import { BankingSessionService, ISession } from '../../core/banking-session.module';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';

interface Voto {
  itemId: string;
  item: string;
  desc: string;
  voto: string;
}

@Component({
  selector: 'app-votoglobal',
  templateUrl: './votoglobal.component.html',
  styleUrls: ['./votoglobal.component.scss'],
  animations: [
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})
export class VotoGlobalComponent implements OnInit {

  meeting: IMeeting; // header
  votos: Voto[] = []; // array de votos cargado por http
  custodioId = '';
  modoCreacion = false;
  totalCards = 0;
  totalShares = 0;

  afterCloseSubscribe = null;
  figuraParticipacionSelected = '';
  tarjeta = false;

  votosForm = this.formBuilder.group({ // form del agrupador de voto
    entity : [{value: 0, disabled: true}, [Validators.required, Validators.minLength(4)]],
    refere : [{value: 0, disabled: true}, Validators.required],
    num : [{value: 0, disabled: true}, Validators.required],
    shareholdername :  [{value: '', disabled: true}, Validators.required],
    figuraParticipacion : [{value: ''}, Validators.required],
    shares : [0, [Validators.required]]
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
    public session: BankingSessionService,
    private dialog: MatDialog,
    private formBuilder: FormBuilder,
    private translate: TranslateService
  ) {}

  ngOnInit() {
    this.meeting = this.session.currentmeeting;
    if (this.meeting === null) {
      this.http.post('currentjunta', {},
        (data) => {
          this.session.currentmeeting = <IMeeting>data;
          this.meeting = this.session.currentmeeting;
        }
      );
    }

    const entityId = this.rutaActiva.snapshot.paramMap.get('entity');
    if (entityId) {
      this.tarjeta = true;
      this.getTarjeta();
    } else {
      this.getTotales();
    }
  }

  getTarjeta() {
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
    this.votosForm.get('figuraParticipacion').valueChanges.subscribe(
      selectedFigura => {
        this.figuraParticipacionSelected = selectedFigura;
      });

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
            if (data2 && data2.coderror === 'OK') {
              for (let i = 0; i < data2.votos.length; i++) {
                this.addItem(data2.votos[i]);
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
}

  addItem(voto: any) {
    this.votos.push({
      itemId: voto.itemId,
      item: voto.item,
      desc: voto.desc,
      voto: voto.tofor > 0 ? 'F' : voto.against > 0 ? 'C' : voto.abstain > 0 ? 'A' : voto.white > 0 ? 'B' : ''
    });
  }

  getTotales() {
    this.http.post('totaltarjetas', {},
      (data) => {
        if (data && data.coderror === 'OK') {
          this.totalCards = data.cards;
          this.totalShares = data.shares;
          this.getVotos();

        } else {
          alert('No se han cargado las tarjetas correctamente.');
        }
    });
  }

  getVotos() {
    this.http.post('votosglobales', {isnew: true},
      (data) => {
        if (!(data.coderror === undefined) && data.coderror === 'OK') {
          this.custodioId = data.custodioid;
          this.votos =  data.votos;

          if (this.meeting.perms.indexOf('SAVE') < 0 || this.meeting.confirmed || this.meeting.over) {
            // this.disableAll();
          }
        }
      });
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

  allTofor() {
    for (const item of this.votos) {
      item.voto = 'F';
    }
  }

  allToAgainst() {
    for (const item of this.votos) {
      item.voto = 'C';
    }
  }

  allToAbstain() {
    for (const item of this.votos) {
      item.voto = 'A';
    }
  }

  allToWhite() {
    for (const item of this.votos) {
      item.voto = 'B';
    }
  }

  isDataValid(): boolean {
    let valid = true;
    if (this.figuraParticipacionSelected !== 'REP') {
      for (const item of this.votos) {
        valid = (item.voto !== '');
        if (!valid) {
          break;
        }
      }
    } else {
      valid = !this.representanteForm.invalid;
    }
    return valid;
  }

  save() {
    if (!this.isDataValid()) {
      alert(' Debe rellenar los votos.');
    } else {
      if (this.tarjeta) {
        const entityId = this.votosForm.controls.entity.value;
        const refereId = this.votosForm.controls.refere.value;
        const nbcliente = this.votosForm.controls.shareholdername.value;
        const numId = this.votosForm.controls.num.value;
        const shares = this.votosForm.controls.shares.value;
        const tipovoto = this.votosForm.controls.figuraParticipacion.value;
        const nbrepresentante = this.representanteForm.controls.nbrepresentante.value;
        const nifrepresentante = this.representanteForm.controls.nifrepresentante.value;
        const nametarjeta = this.representanteForm.controls.nametarjeta.value;
        this.http.post('savevotes', {entity : entityId, refere: refereId, num: numId, nbcliente: nbcliente, shares: shares,
          nametarjeta: nametarjeta, tipovoto: tipovoto, nbrepresentante: nbrepresentante, nifrepresentante: nifrepresentante,
          isnew: this.modoCreacion, votoglobal: this.votos},
        (data) => {
          if (data && data.coderror === 'OK') {
            this.translate.get('anms.votos.saved.ok').subscribe((res: string) => {
              const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
              this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(_ => {
                  this.back();
              });
            });
          } else {
            this.translate.get('anms.votos.saved.nok').subscribe((res: string) => {
            this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res }});
            });
          }
        });
      } else {
        this.http.post('saveglobalvote', {votoglobal: this.votos},
        (data) => {
          if (data && data.coderror === 'OK') {
            this.translate.get('anms.votos.saved.ok').subscribe((res: string) => {
              const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
              this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(_ => {
                  this.back();
              });
            });
          } else {
            this.translate.get('anms.votos.saved.nok').subscribe((res: string) => {
            this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res }});
            });
          }
        });
      }
    }
  }

  back() {
    this.location.back();
  }
}
