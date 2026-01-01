import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormGroup, FormControl } from '@angular/forms';
import { trigger, style, transition, animate, state } from '@angular/animations';

import { HttpRequestService} from '../../core/http-request.service';
import { BankingSessionService, ISession } from '../../core/banking-session.module';

@Component({
  selector: 'app-aviso',
  templateUrl: './aviso.component.html',
  styleUrls: ['./aviso.component.scss'],
  animations: [
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})
export class AvisoComponent implements OnInit {

  changelangSubscribe = null;

  paginaAviso = {
    title : '',
    text : ''
  };

  avisoForm = new FormGroup({
    checked : new FormControl('')
  });

  constructor(
    private router: Router,
    private http: HttpRequestService,
    private dataService: BankingSessionService
  ) {}

  ngOnInit() {
    this.changelangSubscribe = this.dataService.getData().subscribe( (data: any) => {
      if (data.token) {
        this.getAviso();
      }
    });
    this.getAviso();
  }

  getAviso() {
    this.http.post('aviso', { id : 'aviso'},
    (data) => {
      if (data && data.coderror === 'OK') {
        this.paginaAviso.title =  data.title;
        this.paginaAviso.text =  data.text;
      }
    });
  }

  goOK() {
    const sessionData = this.dataService.get() as ISession;
    if (sessionData.admin) {
      this.router.navigate(['admin']);
    } else {
      this.router.navigate(['juntas']);
    }
  }
}
