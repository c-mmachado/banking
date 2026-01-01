import { Component, OnInit, OnDestroy, Input, ViewChild } from '@angular/core';

import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatPaginator, MatTableDataSource, MatSort } from '@angular/material';

import { FormBuilder, FormArray, FormGroup } from '@angular/forms';
import { Observable } from 'rxjs';

import { HttpRequestService } from '../../core/http-request.service';
import { BankingSessionService, ISession } from '../../core/banking-session.module';

import { IMeeting } from '../../bankingAccess/meetings/meetings.model';

interface IJuntasYPermisosByUser {
    juntaid: string;
    logo: string;
    name: string;
    send?: boolean;
    upload?: boolean;
    delete?: boolean;
    confirm?: boolean;
    save?: boolean;
    junta?: boolean;
    quorum?: boolean;
    antecipo?: boolean;
    seguimiento?: boolean;
    voto?: boolean;
}

@Component({
  selector: 'app-permits',
  templateUrl: './permits.component.html',
  styleUrls: ['./permits.component.scss']
})
export class PermitsComponent implements OnInit, OnDestroy  {
  msgform = '';
  dataSession: ISession = null;

  meetings: IMeeting[] = []; // lista de juntas

  displayedColumns_cus = ['logo', 'name', 'send', 'upload', 'delete', 'confirm', 'save'];
  displayedColumns_emi = ['logo', 'name', 'junta', 'quorum', 'antecipo', 'seguimiento', 'voto'];
  displayedColumns = this.displayedColumns_cus;

  juntasYpermisosSource = new MatTableDataSource<IJuntasYPermisosByUser>([]);
  juntasYpermisosData: IJuntasYPermisosByUser[] = [];
  resultsLength = 0;

  itensPermisosFormGroup: FormGroup = this.formBuilder.group({ // array de permisos
      itemsPermisosFormArray: this.formBuilder.array([])
    });

  @Input() userRol: string; // rol del usuario

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  constructor(
      private session: BankingSessionService,
      private rutaActiva: ActivatedRoute,
      private httpBanking: HttpRequestService,
      private http: HttpClient,
      private formBuilder: FormBuilder,
  ) {}

  ngOnInit() {
      this.dataSession = <ISession>this.session.get();
      const userid = this.rutaActiva.snapshot.paramMap.get('userid');
  }

  ngOnDestroy() {
  }

  refreshPermits  (userid: string, rol: string) {

    this.changeVisibleColumns(rol);

    if ( userid ) {
      const observable1 = this.http.post(this.httpBanking.urlService + 'permits', {userid: userid});
      observable1.subscribe( (data: any) => {
        this.msgform = data.msg;
        if ( !(data.coderror === undefined) && data.coderror === 'OK') {
          this.juntasYpermisosData = data.permits.slice(0);
          this.getJuntasYMerge();
        }
      });
    } else {
      this.juntasYpermisosData = [];
      this.getJuntasYMerge();
    }
  }

  mergeListas() { // cuando se tiene las juntas y permits hace el merge de las dos listas
    let item: IJuntasYPermisosByUser[] = [];
    const result: IJuntasYPermisosByUser[] = [];
    for (const junta of this.meetings) {
      item = this.juntasYpermisosData.filter( (element) => {
        if (element.juntaid === junta.juntaid ) {
          return element;
        }
      });
      if (item && item.length > 0) {
        result.push(item[0]);
      } else {
        result.push({
          juntaid : junta.juntaid,
          logo : junta.image,
          name : junta.name,
          send : false,
          upload : false,
          delete : false,
          confirm : false,
          save : false,
          junta : false,
          quorum : false,
          antecipo : false,
          seguimiento : false,
          voto : false
        });
      }
    }

    this.juntasYpermisosData = result.slice(0);
    this.juntasYpermisosSource = new MatTableDataSource<IJuntasYPermisosByUser>(this.juntasYpermisosData);
    // valoriza formarray
    (<FormArray>this.itensPermisosFormGroup.controls.itemsPermisosFormArray).controls = [];
    for (const itemPer of this.juntasYpermisosData) {
      this.addItem(itemPer);
    }
    this.juntasYpermisosSource.paginator = this.paginator;
    this.juntasYpermisosSource.sort = this.sort;
    this.resultsLength =  this.juntasYpermisosData.length;
  }

  getJuntasYMerge(): Observable<{}> {
    const observable = this.http.post(this.httpBanking.urlService + 'juntas', {});
    observable.subscribe( (data: any ) => {
      this.msgform = data.msg;
      if (!data || !data.juntas) {
        this.msgform = 'Http response data undefined';
      } else  if (data.coderror !== 'OK') {
        this.msgform = 'An unexpected error has occurred';
      } else {
        this.meetings = data.juntas.slice(0);
        this.mergeListas();
      }
    });
    return observable;
  }

  applyFilter(filterValue: string) {
      this.juntasYpermisosSource.filter = filterValue.trim().toLowerCase();
  }

  createItem(data: IJuntasYPermisosByUser): FormGroup {
      return this.formBuilder.group({
        send : data ? (data.send ? data.send : '') : '',
        upload : data ? (data.upload ? data.upload : '') : '',
        delete : data ? (data.delete ? data.delete : '') : '',
        confirm : data ? (data.confirm ? data.confirm : '') : '',
        save : data ? (data.save ? data.save : '') : '',
        junta : data ? (data.junta ? data.junta : '') : '',
        quorum : data ? (data.quorum ? data.quorum : '') : '',
        antecipo : data ? (data.antecipo ? data.antecipo : '') : '',
        seguimiento : data ? (data.seguimiento ? data.seguimiento : '') : '',
        voto : data ? (data.voto ? data.voto : '') : ''
        // white : [data ? data.white : '', [invalidNumber()]],
      });
      // }, { validators: this.invalidVotacionOld });
  }

  addItem(data: IJuntasYPermisosByUser): void {
      const farray = this.itensPermisosFormGroup.get('itemsPermisosFormArray') as FormArray;
      farray.push(this.createItem(data));
  }

  changeVisibleColumns(rol) {
    if (rol === 'CUS') {
      this.displayedColumns = this.displayedColumns_cus;
    } else if (rol === 'EMI') {
      this.displayedColumns = this.displayedColumns_emi;
    } else {
      this.displayedColumns = [];
    }
  }
}
