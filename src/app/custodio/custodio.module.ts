import { NgModule } from '@angular/core';
import { HttpClientModule, HttpClient, HTTP_INTERCEPTORS } from '@angular/common/http';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { MatSortModule } from '@angular/material/sort';
import { FormsModule, ReactiveFormsModule  } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

import { NgxSpinnerModule } from 'ngx-spinner';
import { FileDropModule } from 'ngx-file-drop';

import { CustomMaterialModule } from '../core/custom.material.module';
import { HttpRequestService } from '../core/http-request.service';
import { AuthGuardService } from '../core/auth-guard.service';
import { AuthInterceptor } from '../core/auth.interceptor';

import { SharedModule } from '../core/shared.module';

import { CustodioRoutingModule } from './custodio-routing.module';
import { CustodioComponent } from './custodio.component';
import { InstruccionesComponent } from './instrucciones/instrucciones.component';
import { CustomerComponent } from './customers/customer/customer.component';
import { NewCustomerComponent } from './customers/new/newcustomer.component';
import { CustomersComponent } from './customers/customers.component';
import { CardsComponent } from './cards/cards.component';
import { VotosComponent } from './votos/votos.component';
import { VotoGlobalComponent } from './votoglobal/votoglobal.component';

@NgModule({
  declarations: [
    CustodioComponent,
    CustomerComponent,
    NewCustomerComponent,
    CustomersComponent,
    InstruccionesComponent,
    CardsComponent,
    VotosComponent,
    VotoGlobalComponent
  ],
  entryComponents: [],
  imports: [
    SharedModule,
    CustodioRoutingModule,
    HttpClientModule,
    MatSortModule,
    NgbModule,
    NgxSpinnerModule,
    FileDropModule,
    CustomMaterialModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    /*TranslateModule.forRoot({
      loader: {
          provide: TranslateLoader,
          useFactory: HttpLoaderFactory,
          deps: [HttpClient]
      }
    })*/
  ],
  exports : [
  ],
  providers: [
    HttpRequestService,
    AuthGuardService,
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
  ],
  bootstrap: [CustodioComponent]
})
export class CustodioModule { }

// required for AOT compilation
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
  // return new TranslateHttpLoader(http);
}
