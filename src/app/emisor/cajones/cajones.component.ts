import { Component, OnInit, OnDestroy, AfterContentInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { trigger, style, transition, animate, state } from '@angular/animations';
import { Location } from '@angular/common';

import { BankingSessionService } from '../../core/banking-session.module';
import { IMeeting } from '../../bankingAccess/meetings/meetings.model';
import { HttpRequestService } from '../../core/http-request.service';
import { ICajone } from './cajones.model';

@Component({
  selector: 'app-cajones',
  templateUrl: './cajones.component.html',
  styleUrls: ['./cajones.component.scss'],
  animations: [
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})
export class CajonesComponent implements OnInit, OnDestroy, AfterContentInit {

  meeting: IMeeting;
  options: ICajone[];

  successMsg: string;
  errorMsg: string;

  constructor(
    private location: Location,
    private session: BankingSessionService,
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpRequestService
  ) {}

  ngOnInit() {
      const meetingId = this.route.snapshot.paramMap.get('jid');
      this.meeting = this.session.currentmeeting;
      this.http.post('optionsemi', {'juntaid': meetingId}, (data) => {
        if (!data || !data.custodios) {
          this.errorMsg = 'Http response data undefined';
          return;
        } else if (data.coderror !== 'OK') {
          this.errorMsg = 'An unexpected error has occurred';
          return;
        }
      });
  }

  ngAfterContentInit() {
    if (this.meeting === null) {
      this.http.post('currentjunta', {}, (data) => {
          this.session.currentmeeting = <IMeeting>data;
          this.meeting = this.session.currentmeeting;
      });
    }
    this.options = [
      {id: 'IJ', name: 'Informes de Junta', image: 'information.png', link: 'board-reports/'},
      {id: 'PQ', name: 'Proyección de Quorum', image: 'projection.png', link: 'projection/' },
      {id: 'AV', name: 'Anticipo de voto', image: 'expect.jpg', link: 'vote-advance/' },
      {id: 'SJ', name: 'Seguimiento de junta', image: 'follow.png', link: 'board-tracking/' },
      {id: 'JE', name: 'Junta electronica', image: 'configure.png', link: 'electronic-board/' },
      {id: 'SC', name: 'Seguimiento de Custodios', image: 'configure.png', link: 'custodian-followup/' }
    ];
  }

  ngOnDestroy() {
  }

  back() {
    this.router.navigate(['juntas-emisor']);
  }
}
