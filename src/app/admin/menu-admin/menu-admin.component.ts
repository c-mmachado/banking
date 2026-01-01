import { Component, OnInit, OnDestroy } from '@angular/core';
import { trigger, style, transition, animate, state } from '@angular/animations';
import { Router } from '@angular/router';

import { HttpRequestService } from '../../core/http-request.service';
import { BankingSessionService } from '../../core/banking-session.module';

@Component({
    selector: 'app-menu-admin',
    templateUrl: './menu-admin.component.html',
    styleUrls: ['./menu-admin.component.scss'],
    animations: [
        trigger('simpleFadeAnimation', [
            transition(':enter', [style({opacity: 0}), animate(1000)]),
            transition(':leave', [style({opacity: 0}), animate(600)])
        ])
    ]
})

export class MenuAdminComponent implements OnInit, OnDestroy {

    constructor(
        private session: BankingSessionService,
        private router: Router,
        private http: HttpRequestService
    ) {}

    ngOnInit() {
        this.session.init();
        this.http.post('quituser', {},
        (data: any) => {
            if (data && data.coderror === 'OK') {
                this.session.removeUserSubstitution();
            }
        });
    }

    ngOnDestroy() {
    }

    usuarios() {
        this.router.navigate(['usuarios']);
    }

    custodios() {
        this.router.navigate(['custodio']);
    }

    emisor() {
        this.router.navigate(['usuario-emisor']);
    }

    gestora() {
      this.router.navigate(['gestora']);
  }

    trazabilidad() {
    }

    mailing() {
        this.router.navigate(['usuario-mailing']);
    }
}
