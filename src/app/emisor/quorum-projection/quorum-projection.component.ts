import { Component, OnInit, OnDestroy } from '@angular/core';
import { animate, state, style, transition, trigger} from '@angular/animations';
import * as Highcharts from 'highcharts';
import { MatDialog, MatTableDataSource } from '@angular/material';
import { SelectionModel } from '@angular/cdk/collections';
import { TranslateService } from '@ngx-translate/core';

import { UploadEvent, UploadFile, FileSystemFileEntry, FileSystemDirectoryEntry } from 'ngx-file-drop';

import { IeventPublication, IitemPublicado } from '../subheader-emisor/subheader-emisor.component';
import { HttpRequestService} from '../../core/http-request.service';
import { BankingSessionService } from '../../core/banking-session.module';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';

interface IQuorumProjection {
    titulo1: string;
    titulo2: string;
    datos: IRowProjection[];
    disclaimer: string;
}

interface IRowProjection {
  nombre1: string;
  valor1: number;
  nombre2: string;
  valor2: number;
}

@Component({
  selector: 'app-quorum-projection',
  templateUrl: './quorum-projection.component.html',
  styleUrls: ['./quorum-projection.component.scss'],
  animations: [
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})
export class QuorumProjectionComponent implements OnInit, OnDestroy {

    dataSession = null;
    afterCloseSubscribe = null; // for dialog box

    chart: Highcharts.Chart;
    chartOptions: any = null;
    proyeccion: IQuorumProjection;

    datosDS: MatTableDataSource<IRowProjection>;
    datosSelModel = new SelectionModel<IRowProjection>(true, []);
    columnsDatos: string[] = ['nombre1', 'valor1', 'nombre2', 'valor2', 'select'];

    itemSel = -1;
    fieldSel = '';

    currentpub: IitemPublicado = null;
    esBorrador = false;
    report = null;

    public files: UploadFile[] = [];
    public fileSelected: File = null;

    constructor(
        private session: BankingSessionService,
        private http: HttpRequestService,
        private dialog: MatDialog,
        private translate: TranslateService
    ) {}

    ngOnInit() {
        this.dataSession =  this.session.init();
        this.translate.get('amns.emisor.quorum-proyection.diashabiles').subscribe(trans => {
          this.chartOptions = {
            chart: { type: 'line'},
            title: { text: ''},
            plotOptions: { series: { dataLabels: { enabled: true, format: '{y}%'}, } },
            credits: { enabled: false },
            series: [
                { type: 'line', name: '', color: '#ccc', data: [], xAxis: 0},
                { type: 'line', name: '', color: '#f00',  data: [], xAxis: 1}
            ],
            xAxis: [
                { type: 'category', categories:  [] },
                { type: 'category',
                  title : { text : trans, align: 'low', offset: 8, x: -50,
                  style: { 'color': '#f00', 'font-size': '9px', 'font-weight': 'bold'}},
                  categories:  [],
                  labels: { style: {'color': '#f00'}},
                  lineWidth: 0,
                  tickWidth: 0,
                  linkedTo: 0
                }
            ],
            yAxis: {
                title : { text : ''},
                labels: {format: '{value}%'},
                allowDecimals: true,
                min: 0.00,
                max: 100.00,
                minRange: 20,
                gridLineWidth: 0,
                lineWidth: 1,
                lineColor: '#ccc',
                tickWidth: 1,
                tickLength: 5,
                tickAmount: 11
            },
            legend: {
                layout: 'vertical',
                align: 'left',
                verticalAlign: 'top',
                borderColor: '#ccc',
                borderWidth: 1,
                margin: 0,
                floating: true,
                x: 50,
                y: 0
            },
        };
        this.chart = Highcharts.chart('chartcontainer', this.chartOptions);
      });
    }

    ngOnDestroy() {
        if (this.afterCloseSubscribe !== null) {
          this.afterCloseSubscribe.unsubscribe();
        }
    }

    loadData(event: IeventPublication) {
      this.currentpub = event.item;
      this.esBorrador = event.esBorrador;
      if (this.currentpub) {
        this.getProyeccion(this.currentpub.pubid);
        this.getInformes(this.currentpub.pubid);
      } else {
        this.proyeccion = { titulo1: '', titulo2: '', datos: null, disclaimer: ''};
        this.datosDS = new MatTableDataSource<IRowProjection>(this.proyeccion.datos);
        this.report = null;
        this.drawChart();
      }
    }

    loadDataInBorrador(event: IeventPublication) {
      if (event && event.item) {
        this.getProyeccion(event.item.pubid);
        this.getInformes(event.item.pubid);
      }
    }

    getProyeccion(pubid: string) {
      this.http.post('datosproyeccion', {pubid: pubid},
          (data) => {
          if (data && data.coderror === 'OK') {
              this.proyeccion = data;
              this.datosDS = new MatTableDataSource<IRowProjection>(this.proyeccion.datos);
              this.drawChart();
          } else {
            this.proyeccion = { titulo1: '', titulo2: '', datos: null, disclaimer: ''};
            this.datosDS = new MatTableDataSource<IRowProjection>(this.proyeccion.datos);
            this.drawChart();
          }
        });
    }

    getInformes(pubid: string) {
      this.report = null;
      this.http.post('informes', {pubid: pubid, typeInfo: 'quorum-projection'},
      (data) => {
      if (data && data.coderror === 'OK' && data.informes) {
          for (let i = 0; i < data.informes.length; i++) {
              if (data.informes[i].name === 'DOC_PROYECCION_QUORUM') {
                this.report = data.informes[i];
              }
          }
        }
      });
    }

    drawChart() {
      let title1 = '';
      const cat1: string[] = [];
      const serie1: number[] = [];
      let title2 = '';
      const cat2: string[] = [];
      const serie2: number[] = [];

      if (this.datosDS && this.proyeccion) {
        title1 = this.proyeccion.titulo1;
        title2 = this.proyeccion.titulo2;
        if (this.datosDS.data !== null && this.datosDS.data.length > 0) {
          const datos: IRowProjection[] = this.datosDS.data;
          for (const element of datos) {
            cat1.push(element.nombre1);
            if (element.valor1) {
              serie1.push(parseFloat(element.valor1.toString()));
            }
            cat2.push(element.nombre2);
            if (element.valor2) {
              serie2.push(parseFloat(element.valor2.toString()));
            }
          }
        }
      }

      this.chartOptions.series[0].name = title1;
      this.chartOptions.xAxis[0].categories = cat1;
      this.chartOptions.series[0].data = serie1;
      this.chartOptions.series[1].name = title2;
      this.chartOptions.xAxis[1].categories = cat2;
      this.chartOptions.series[1].data = serie2;
      this.chart.update(this.chartOptions);
    }

    addRow() {
      const newRow: IRowProjection = {nombre1: null, valor1: null, nombre2: null, valor2: null};
      if (this.datosDS.data) {
        this.datosDS.data.push(newRow);
        this.datosDS = new MatTableDataSource<IRowProjection>(this.datosDS.data);
      } else {
        this.datosDS = new MatTableDataSource<IRowProjection>([newRow]);
      }
      this.datosSelModel = new SelectionModel<IRowProjection>(true, []);
    }

    dupRows() {
      const count = this.datosSelModel.selected.length;
      if (count === 0) {
        this.translate.get('amns.emisor.tabla.seleccionvacia').subscribe(trans => {
          this.dialog.open(DialogBoxComponent, {  // width: '400px',
            data: { type: 'warn', text: trans}
          });
        });
      } else {
        this.translate.get('amns.emisor.tabla.duplicar.warning').subscribe(trans => {
          const dialogRef = this.dialog.open(DialogBoxComponent, {  // width: '400px',
            data: { type: 'ask', text: trans}
          });
          this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
            if ( !(result === undefined) && result === 'OK' ) {
              this.datosSelModel.selected.forEach(item => {
                const row = Object.assign({}, this.datosDS.data.find(d => d === item));
                this.datosDS.data.push(row);
              });
              this.datosDS = new MatTableDataSource<IRowProjection>(this.datosDS.data);
              this.datosSelModel = new SelectionModel<IRowProjection>(true, []);
            }
            if (this.afterCloseSubscribe ) {
              this.afterCloseSubscribe.unsubscribe();
            }
          });
        });
      }
    }

    delRows() {
      const count = this.datosSelModel.selected.length;
      if (count === 0) {
        this.translate.get('amns.emisor.tabla.seleccionvacia').subscribe(trans => {
          this.dialog.open(DialogBoxComponent, {  // width: '400px',
            data: { type: 'warn', text: trans}
          });
        });
      } else {
        this.translate.get('amns.emisor.tabla.borrar.warning').subscribe(trans => {
          const dialogRef = this.dialog.open(DialogBoxComponent, {  // width: '400px',
            data: { type: 'ask', text: trans}
          });
          this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
            if ( !(result === undefined) && result === 'OK' ) {
              this.datosSelModel.selected.forEach(item => {
                const index: number = this.datosDS.data.findIndex(d => d === item);
                this.datosDS.data.splice(index, 1);
              });
              this.datosDS = new MatTableDataSource<IRowProjection>(this.datosDS.data);
              this.datosSelModel = new SelectionModel<IRowProjection>(true, []);
            }
            if (this.afterCloseSubscribe ) {
              this.afterCloseSubscribe.unsubscribe();
            }
          });
        });
      }
    }

    savePub(event: IeventPublication) {
      this.currentpub = event.item;
      this.proyeccion.datos = this.datosDS.data;
      this.http.post('saveproyeccion', {pubid: this.currentpub.pubid, datosproyeccion: this.proyeccion,
                                      disclaimer: this.proyeccion.disclaimer},
      (data) => {
        if (data && data.coderror === 'OK') {
          this.translate.get('amns.emisor.borrador.saved').subscribe(trans => {
            this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: trans} });
          });
        } else {
          this.translate.get('amns.emisor.borrador.saved.error').subscribe(trans => {
            this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: trans} });
          });
        }
      });
    }



    dropped(event: UploadEvent) {
      this.files = event.files;
      for (const droppedFile of event.files) {
        if (droppedFile.fileEntry.isFile) {
          const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
          fileEntry.file((file: File) => {
            this.fileSelected = file;
          });
        } else {
          const fileEntry = droppedFile.fileEntry as FileSystemDirectoryEntry;
        }
      }
    }

    fileOver(event: any) {
    }

    fileLeave(event: any) {
    }

    onFileChanged(event: any) {
      const file = event.target.files[0];
      this.fileSelected = event.target.files[0];
    }

    uploadFile() {
      if (this.currentpub.pubid === 'borrador') {
        this.translate.get('anms.emisor.quorum-proyection.saveuploadfile', {}).subscribe((res: string) => {
            this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res} });
        });
      } else {
        const formDataParam = new FormData();
        formDataParam.append('custodiofile', this.fileSelected, this.fileSelected.name);
        formDataParam.append('typeInfo', 'quorum-projection');
        formDataParam.append('pubid', this.currentpub.pubid);
        this.http.post('uploadDocument', formDataParam,
          (data) => {
            this.getInformes(this.currentpub.pubid);
            if (data && data.coderror === 'OK') {
              this.translate.get('anms.emisor.quorum-proyection.sendok', {}).subscribe((res2: string) => {
                this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res2} });
              });
            } else if (data && data.msgerror !== '') {
                this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: data.msgerror} });
            } else {
              this.translate.get('anms.emisor.quorum-proyection.sendnok', {}).subscribe((res2: string) => {
                this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res2} });
              });
            }
            this.fileSelected = null;
        });
      }
    }

}
