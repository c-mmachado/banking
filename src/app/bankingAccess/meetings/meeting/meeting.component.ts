import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';

import { IMeeting } from '../meetings.model';
import { BankingSessionService, ISession } from '../../../core/banking-session.module';

@Component({
  selector: 'app-meeting',
  templateUrl: './meeting.component.html',
  styleUrls: ['./meeting.component.scss']
})

export class MeetingComponent {
  @Input() user: ISession;
  @Input() meeting: IMeeting;
  @Output() click = new EventEmitter<IMeeting>();

  constructor(
    private router: Router,
    public session: BankingSessionService
  ) { }

  goMeeting(meeting: IMeeting) {
    const sessionData = this.session.get() as ISession;
    this.session.currentmeeting = meeting;
    if ( sessionData.admin  ) {
      if (this.router.url === '/juntas') {
        this.router.navigate(['juntas/' + meeting.juntaid]);
      } else if (this.router.url === '/juntas-emisor') {
        this.router.navigate(['optionsemi/' + meeting.juntaid]);
      }
    } else {
      if (sessionData.aplica.toUpperCase() === 'EMI') {
        this.router.navigate(['optionsemi/' + meeting.juntaid]);
      } else {
        this.router.navigate(['juntas/' + meeting.juntaid]);
      }
    }

  }
}
