import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IMeeting } from '../../bankingAccess/meetings/meetings.model';
import { BankingSessionService, ISession } from '../../core/banking-session.module';
import { HttpRequestService } from '../../core/http-request.service';

@Component({
  selector: 'app-breadcrum',
  templateUrl: './breadcrum.component.html',
  styleUrls: ['./breadcrum.component.scss']
})
export class BreadcrumComponent implements OnInit, OnDestroy {
  user: ISession;
  meeting: IMeeting;
  deadline: number;
  errorMsg: string;

  constructor(
    private session: BankingSessionService,
    private route: ActivatedRoute,
    private http: HttpRequestService) {}

  ngOnInit() {
      this.user = <ISession>this.session.get();
      this.meeting = this.session.currentmeeting;
      if (this.meeting === null) {
        this.http.post('currentjunta', {},
          (data) => {
            this.session.currentmeeting = <IMeeting>data;
            this.meeting = this.session.currentmeeting;
            const now = new Date();
            const deadline = new Date(this.meeting.deadline);
            this.deadline = Math.ceil((deadline.valueOf() - now.valueOf()) / 1000 / 60 / 60 / 24);
          }
        );
      } else {
        const now = new Date();
        const deadline = new Date(this.meeting.deadline);
        this.deadline = Math.ceil((deadline.valueOf() - now.valueOf()) / 1000 / 60 / 60 / 24);
      }
  }

  ngOnDestroy() {
  }
}
