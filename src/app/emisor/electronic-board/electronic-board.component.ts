import { Component, OnInit } from '@angular/core';
import { animate, state, style, transition, trigger} from '@angular/animations';

import { BankingSessionService } from '../../core/banking-session.module';
import { HttpRequestService} from '../../core/http-request.service';
import { IeventPublication, IitemPublicado } from '../subheader-emisor/subheader-emisor.component';

@Component({
  selector: 'app-electronic-board',
  templateUrl: './electronic-board.component.html',
  styleUrls: ['./electronic-board.component.scss'],
  animations: [
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})
export class ElectronicBoardComponent implements OnInit {

  currentpub: IitemPublicado = null;
  reportElectronico = null;

  constructor(
      private session: BankingSessionService,
      private http: HttpRequestService
  ) {}

  ngOnInit() {
      this.session.init();
  }

  loadData(event: IeventPublication) {
    this.currentpub = event.item;
      if (this.currentpub) {
        this.getInformes();
      }
  }


  getInformes() {
    this.reportElectronico = null;
    this.http.post('informes', {pubid: this.currentpub.pubid, typeInfo: 'electronic-board'},
    (data) => {
    if (data && data.coderror === 'OK' && data.informes) {
        for (let i = 0; i < data.informes.length; i++) {
            if (data.informes[i].name === 'VOTO_ELECTRONICO') {
              this.reportElectronico = data.informes[i];
            }
        }
      }
    });
  }

  savePub(event: IeventPublication) {
    this.currentpub = event.item;
    alert('##> Se ha guardado correctamente');
  }

}
