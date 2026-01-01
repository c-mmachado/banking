import { Component, OnInit } from '@angular/core';
import { Chart } from 'angular-highcharts';
import { animate, state, style, transition, trigger} from '@angular/animations';
import { MatDialog } from '@angular/material';
import { TranslateService } from '@ngx-translate/core';

import { HttpRequestService} from '../../core/http-request.service';
import { BankingSessionService } from '../../core/banking-session.module';
import { IeventPublication, IitemPublicado } from '../subheader-emisor/subheader-emisor.component';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';

interface IdatosQuorum {
    type: string;
    shareholders: string;
    shares: string;
    nominal: string;
    capital: string;
}

interface IdatosVotacion {
    punto: string;
    favor: string;
    porcfavor: string;
    contra: string;
    porccontra: string;
    abstencion: string;
    porcabstencion: string;
    blanco: string;
    porcblanco: string;
    total: string;
    porctotal: string;
}

@Component({
  selector: 'app-board-reports',
  templateUrl: './board-reports.component.html',
  styleUrls: ['./board-reports.component.scss'],
  animations: [
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})
export class BoardReportsComponent implements OnInit {

    dataSession = null;

    datosQuorum: IdatosQuorum[];
    chartQuorum: Chart = null;
    columnsQuorum: string[] = ['type', 'shareholders', 'shares', 'nominal', 'capital'];

    datosVotacion: IdatosVotacion[];
    chartVotacion: Chart = null;
    columnsVotacion1: string[] = ['top_punto', 'top_favor', 'top_contra', 'top_abstencion', 'top_blanco', 'top_total'];
    columnsVotacion2: string[] = ['punto', 'favor', 'porcfavor', 'contra', 'porccontra',
              'abstencion', 'porcabstencion', 'blanco', 'porcblanco', 'total', 'porctotal'];

    logarithmicGraphicVotacion = true;

    reportQuorum = null;
    reportVotacion = null;
    reportComposicion = null;
    reportVotoFavor = null;
    reportVotoContra = null;
    reportVotoAsbtencion = null;
    reportVotoBlanco = null;

    currentpub: IitemPublicado = null;

    constructor(
        private sessionService: BankingSessionService,
        private http: HttpRequestService,
        private dialog: MatDialog,
        private translate: TranslateService
    ) {}

    ngOnInit() {
        this.dataSession = this.sessionService.init();
        this.chartQuorum = new Chart({
          chart: { type: 'pie' },
          title: { text: '' },
          credits: { enabled: false },
          series: []
        });
    }

    loadData(event: IeventPublication) {
      if (event && event.item) {
        this.currentpub = event.item;
        this.getDatosQuorum();
        this.getDatosVotacion();
        this.getInformes();
        // this.getDatos();
      }
    }

    /*
    getDatos() {

      const juntaid = this.sessionService.currentmeeting.juntaid;
      alert("-1---> " + juntaid);
      this.http.post('usermails', {juntaid: juntaid, cdobjeto: '0019'},
      (data) => {
        if (data && data.coderror === 'OK') {
         alert("-2---> " + JSON.stringify(data));

         this.http.post('savemails', {juntaid: juntaid, cdobjeto: '0019', mails: data.mails},
         (data2) => {
          if (data2 && data2.coderror === 'OK') {
           alert("-3---> " + JSON.stringify(data2));
          } else {
            this.datosQuorum = null;
            alert('getDatosQuorum> ##> ' + data.funccode + ' >> ' + data.msgerror);
          }
        });


        } else {
          this.datosQuorum = null;
          alert('getDatosQuorum> ##> ' + data.funccode + ' >> ' + data.msgerror);
        }
    });
    }
  */


    getDatosQuorum() {
      this.http.post('datosquorum', {pubid:  this.currentpub.pubid},
        (data) => {
          if (data && data.coderror === 'OK') {
            this.datosQuorum = data.datos;
            if (this.datosQuorum) {
              this.makeGraphicdatosQuorum();
            }
          } else {
            this.datosQuorum = null;
            alert('getDatosQuorum> ##> ' + data.funccode + ' >> ' + data.msgerror);
          }
      });
    }

    makeGraphicdatosQuorum() {
        const presentes = parseFloat(this.datosQuorum[0].capital);
        const representados = parseFloat(this.datosQuorum[1].capital);
        const ausentes =  100 - presentes - representados;
        this.chartQuorum.removeSeries(0);
        this.chartQuorum.addSeries({
            name: 'quorum',
            type: 'pie',
            data: [
              {name: 'PRESENTES', color: 'rgba(255,0,0,0.6)', y: presentes},
              {name: 'REPRESENTADOS', color: 'rgba(0,153,153,0.6)', y: representados},
              {name: 'NO PARTICIPA', color: 'rgba(200,200,200,0.6)', y: ausentes}
            ]},
            true, true);
    }

    getDatosVotacion() {
      this.http.post('datosvotaciones', {pubid: this.currentpub.pubid},
        (data) => {
        if (data && data.coderror === 'OK') {
            this.datosVotacion = data.votos;
            if (this.datosVotacion) {
              this.makeGraphicdatosVotacion();
            }
          } else {
            this.datosVotacion = null;
          }
      });
    }

    makeGraphicdatosVotacion() {
      const serieInVotes = new Array();
      const serieAgainstVotes = new Array();
      const serieAbstentionVotes = new Array();
      const serieWhiteVotes = new Array();
      const serieDayVotes = new Array();
      for (const item of  this.datosVotacion) {
            serieInVotes.push(parseFloat(item.porcfavor));
            serieAgainstVotes.push(parseFloat(item.porccontra));
            serieAbstentionVotes.push(parseFloat(item.porcabstencion));
            serieWhiteVotes.push(parseFloat(item.porcblanco));
            serieDayVotes.push(item.punto);
      }

      let favorText = 'A favor';
      this.translate.get('amns.emisor.board-reports.favor').subscribe(trans => {
        favorText = trans;
      });
      let contraText = 'En contra';
      this.translate.get('amns.emisor.board-reports.contra').subscribe(trans => {
        contraText = trans;
      });
      let abstencionText = 'Abstencion';
      this.translate.get('amns.emisor.board-reports.abstencion').subscribe(trans => {
        abstencionText = trans;
      });
      let blancoText = 'En blanco';
      this.translate.get('amns.emisor.board-reports.blanco').subscribe(trans => {
        blancoText = trans;
      });

      this.chartVotacion = new Chart({
        chart: { type: 'column'},
        title: { text: ''},
        plotOptions: { column: {} },
        credits: { enabled: false },
        yAxis: [{
            type: this.logarithmicGraphicVotacion ? 'logarithmic' : 'linear',
            title: { text: ''},
            max : 100,
            alignTicks: false,
            endOnTick: false,
            labels: {format: '{value}%'}
        }],
        xAxis: [{
            title: { text: ''},
            categories : serieDayVotes
        }],
        legend: {
            layout: 'horizontal',
            align: 'center',
            verticalAlign: 'bottom',
            y: 20
        },
        series: [
          { type: 'column', name: favorText, color: 'rgba(255,0,0,0.6)', data: serieInVotes },
          { type: 'column', name: contraText, color: 'rgba(255,116,0,0.6)', data: serieAgainstVotes },
          { type: 'column', name: abstencionText, color: 'rgba(0,153,153,0.6)', data: serieAbstentionVotes },
          { type: 'column', name: blancoText, color: 'rgba(0,204,0,0.6)', data: serieWhiteVotes },
          ]
      });
    }

    escalaGraphicVotacion(type_escala: string ) {
        if (type_escala === 'log') {
          this.logarithmicGraphicVotacion = true;
        } else {
          this.logarithmicGraphicVotacion = false;
        }
        this.makeGraphicdatosVotacion();
    }

    getInformes() {
      this.reportQuorum = null;
      this.reportVotacion = null;
      this.reportComposicion = null;
      this.reportVotoFavor = null;
      this.reportVotoContra = null;
      this.reportVotoAsbtencion = null;
      this. reportVotoBlanco = null;
      this.http.post('informes', {pubid: this.currentpub.pubid, typeInfo: 'board-reports'},
      (data) => {
      if (data && data.coderror === 'OK' && data.informes) {
          for (let i = 0; i < data.informes.length; i++) {
              if (data.informes[i].name === 'QUORUM_PROVISIONAL') {
                this.reportQuorum = data.informes[i];
              } else if (data.informes[i].name === 'VOTACIONES') {
                this.reportVotacion = data.informes[i];
              } else if (data.informes[i].name === 'COMPOSICION') {
                this.reportComposicion = data.informes[i];
              } else if (data.informes[i].name === 'VOTO_FAVOR') {
                this.reportVotoFavor = data.informes[i];
              } else if (data.informes[i].name === 'VOTO_CONTRA') {
                this.reportVotoContra = data.informes[i];
              } else if (data.informes[i].name === 'VOTO_ABSTENCION') {
                this.reportVotoAsbtencion = data.informes[i];
              } else if (data.informes[i].name === 'VOTO_BLANCO') {
                this. reportVotoBlanco = data.informes[i];
              }
          }
        }
      });
    }

    savePub(event: IeventPublication) {
      this.currentpub = event.item;
      this.translate.get('amns.emisor.borrador.saved').subscribe(trans => {
        this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: trans} });
      });
    }

}
