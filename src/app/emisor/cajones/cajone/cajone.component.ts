import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { ICajone } from '../cajones.model';
import { IMeeting } from '../../../bankingAccess/meetings/meetings.model';

@Component({
  selector: 'app-cajone',
  templateUrl: './cajone.component.html',
  styleUrls: ['./cajone.component.scss']
})

export class CajoneComponent implements OnInit, OnDestroy {

  @Input() option: ICajone;
  @Output() click = new EventEmitter<ICajone>();

  meeting: IMeeting;

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit() {
  }

  ngOnDestroy() {
  }

  clicked(option: ICajone) {
    const meetingId = this.route.snapshot.paramMap.get('jid');
    this.router.navigate([option.link, meetingId]);
  }
}
