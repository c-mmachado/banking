import { Component, OnInit } from '@angular/core';
import { trigger, style, transition, animate, state } from '@angular/animations';
import { BankingSessionService, ISession } from '../../core/banking-session.module';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.component.html',
  styleUrls: ['./perfil.component.scss'],
  animations: [
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})
export class PerfilComponent implements OnInit {
  infoSession: ISession;

  openPwdForm = false;

  constructor( private session: BankingSessionService) { }

  ngOnInit() {
    this.infoSession = <ISession>this.session.get();
  }

}
