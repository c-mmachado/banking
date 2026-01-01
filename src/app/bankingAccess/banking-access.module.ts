import { NgModule } from '@angular/core';

import { HttpClientModule, HttpClient, HTTP_INTERCEPTORS } from '@angular/common/http';

import { NgxSpinnerModule } from 'ngx-spinner';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { FormsModule, ReactiveFormsModule  } from '@angular/forms';
import { CustomMaterialModule } from '../core/custom.material.module';

import { TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

import { RecaptchaModule, RECAPTCHA_SETTINGS, RecaptchaSettings, RECAPTCHA_LANGUAGE, RECAPTCHA_BASE_URL } from 'ng-recaptcha';
import { RecaptchaFormsModule } from 'ng-recaptcha/forms';

import { BankingSessionModule } from '../core/banking-session.module';
import { HttpRequestService } from '../core/http-request.service';
import { AuthGuardService } from '../core/auth-guard.service';
import { AuthInterceptor } from '../core/auth.interceptor';
import { BankingCaptchaComponent } from '../core/banking-captcha/banking-captcha.component';

import { DialogBoxComponent } from '../core/dialogBox/dialogBox.component';

import { BankingAccessRoutingModule } from './banking-access-routing.module';
import { BankingAccessComponent } from './banking-access.component';
import { NotFoundComponent } from './not-found/not-found.component';
import { MainHeaderComponent } from './main-header/main-header.component';
import { PerfilComponent } from './perfil/perfil.component';
import { LoginComponent } from './login/login.component';
import { AvisoComponent } from './aviso/aviso.component';
import { PasschangeComponent } from './passchange/passchange.component';
import { MeetingComponent } from './meetings/meeting/meeting.component';
import { MeetingsComponent } from './meetings/meetings.component';

@NgModule({
  declarations: [
    DialogBoxComponent,
    BankingCaptchaComponent,
    BankingAccessComponent,
    NotFoundComponent,
    MainHeaderComponent,
    PerfilComponent,
    LoginComponent,
    AvisoComponent,
    PasschangeComponent,
    MeetingComponent,
    MeetingsComponent
  ],
  entryComponents: [DialogBoxComponent],
  imports: [
    BankingSessionModule,
    BankingAccessRoutingModule,
    HttpClientModule,
    NgbModule,
    NgxSpinnerModule,
    CustomMaterialModule,
    FormsModule,
    ReactiveFormsModule,
    RecaptchaModule,
    RecaptchaFormsModule,
    TranslateModule
  ],
  exports : [

  ],
  providers: [
    HttpRequestService,
    AuthGuardService,
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    {
      provide: RECAPTCHA_SETTINGS, // 6LfnQogUAAAAAHLSawDVz2dtX5oJJ98sZM3rI9oM
      useValue: { siteKey: '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI' } as RecaptchaSettings
    },
    {
      provide: RECAPTCHA_LANGUAGE,
      useValue: 'en'
    },
    {
      provide: RECAPTCHA_BASE_URL,
      useValue: 'https://recaptcha.net/recaptcha/api.js'
    }
  ],
  bootstrap: [BankingAccessComponent]
})
export class BankingAccessModule { }

// required for AOT compilation
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
  // return new TranslateHttpLoader(http);
}
