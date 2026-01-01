import { NgModule } from '@angular/core';

import { HttpClientModule, HttpClient, HTTP_INTERCEPTORS } from '@angular/common/http';

import { NgxSpinnerModule } from 'ngx-spinner';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { FileDropModule } from 'ngx-file-drop';

import { MatSortModule } from '@angular/material/sort';

import { FormsModule, ReactiveFormsModule  } from '@angular/forms';
import { CustomMaterialModule } from '../core/custom.material.module';
import { MatPaginatorIntl } from '@angular/material';

// import ngx-translate and the http loader
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

import { BankingSessionModule } from '../core/banking-session.module';
import { HttpRequestService } from '../core/http-request.service';
import { AuthGuardService } from '../core/auth-guard.service';
import { AuthInterceptor } from '../core/auth.interceptor';

import { SharedModule } from '../core/shared.module'; // BreadcrumComponent, ConfirmationComponent

import { AdminRoutingModule } from './admin.routing.module';
import { AdminComponent } from './admin.component';
import { MenuAdminComponent } from './menu-admin/menu-admin.component';
import { UsuariosComponent } from './usuarios/usuarios.component';
import { FormUsuarioComponent } from './form-usuario/form-usuario.component';
import { DatosUsuarioComponent } from './datos-usuario/datos-usuario.component';
import { PermitsComponent } from './permits/permits.component';
import { MailingComponent } from './mailing/mailing.component';

@NgModule({
  declarations: [
    AdminComponent,
    MenuAdminComponent,
    UsuariosComponent,
    FormUsuarioComponent,
    DatosUsuarioComponent,
    PermitsComponent,
    MailingComponent
  ],
  entryComponents: [],
  imports: [
    SharedModule,
    // BankingSessionModule.forRoot(),
    AdminRoutingModule,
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
  bootstrap: [AdminComponent]
})
export class AdminModule { }

// required for AOT compilation
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
  // return new TranslateHttpLoader(http);
}
