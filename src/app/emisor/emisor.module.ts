import { NgModule } from '@angular/core';

import { HttpClientModule, HttpClient, HTTP_INTERCEPTORS } from '@angular/common/http';

import { NgxSpinnerModule } from 'ngx-spinner';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { FileDropModule } from 'ngx-file-drop';

import { MatSortModule } from '@angular/material/sort';

import { FormsModule, ReactiveFormsModule  } from '@angular/forms';
import { CustomMaterialModule } from '../core/custom.material.module';
import { MAT_DATE_LOCALE } from '@angular/material';

// import ngx-translate and the http loader
import { TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

import { EditorModule } from '@tinymce/tinymce-angular';

import { ChartModule } from 'angular-highcharts';

import { TextareaAutosizeModule } from 'ngx-textarea-autosize';

import { SharedModule } from '../core/shared.module'; // BreadcrumComponent, ConfirmationComponent

import { HttpRequestService } from '../core/http-request.service';
import { AuthGuardService } from '../core/auth-guard.service';
import { AuthInterceptor } from '../core/auth.interceptor';

import { DownloadPdfExcelComponent } from '../core/download-pdfexcel/download-pdfexcel.component';

import { NumberOnlyDirective } from '../core/number.directive';
import { SafePipe } from '../core/safe.pipe';

import { EmisorRoutingModule } from './emisor-routing.module';
import { SubheaderEmisorComponent } from './subheader-emisor/subheader-emisor.component';
import { EmisorComponent } from './emisor.component';
import { CajonesComponent } from './cajones/cajones.component';
import { CajoneComponent } from './cajones/cajone/cajone.component';
import { VoteAdvanceComponent } from './vote-advance/vote-advance.component';
import { QuorumProjectionComponent } from './quorum-projection/quorum-projection.component';
import { BoardReportsComponent } from './board-reports/board-reports.component';
import { BoardTrackingComponent } from './board-tracking/board-tracking.component';
import { TableTrackingComponent } from './board-tracking/table-tracking/table-tracking.component';
import { ElectronicBoardComponent } from './electronic-board/electronic-board.component';
import { CustTrackingComponent } from './cust-tracking/cust-tracking.component';

@NgModule({
  declarations: [
    NumberOnlyDirective,
    SubheaderEmisorComponent,
    DownloadPdfExcelComponent,
    EmisorComponent,
    CajonesComponent,
    CajoneComponent,
    VoteAdvanceComponent,
    QuorumProjectionComponent,
    BoardReportsComponent,
    BoardTrackingComponent,
    TableTrackingComponent,
    ElectronicBoardComponent,
    SafePipe,
    CustTrackingComponent
  ],
  entryComponents: [],
  imports: [
    SharedModule,
    EmisorRoutingModule,
    HttpClientModule,
    MatSortModule,
    NgbModule,
    NgxSpinnerModule,
    FileDropModule,
    CustomMaterialModule,
    FormsModule,
    ReactiveFormsModule,
    EditorModule,
    ChartModule,
    TextareaAutosizeModule,
    TranslateModule,
    /*TranslateModule.forRoot({
      loader: {
          provide: TranslateLoader,
          useFactory: HttpLoaderFactory,
          deps: [HttpClient]
      }
    })*/
  ],
  exports : [],
  providers: [
    HttpRequestService,
    AuthGuardService,
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    {provide: MAT_DATE_LOCALE, useValue: 'en-GB'}
  ],
  bootstrap: [EmisorComponent]
})
export class EmisorModule {}

// required for AOT compilation
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
  // return new TranslateHttpLoader(http);
}
