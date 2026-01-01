import { Component, OnInit, ViewChild } from '@angular/core';
import {Router} from '@angular/router';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { MatDialog } from '@angular/material';

import { HttpRequestService} from '../../core/http-request.service';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';
import { BankingSessionService } from '../../core/banking-session.module';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  loginForm = new FormGroup({
    username : new FormControl(),
    password : new FormControl(),
    recaptchaReactive: new FormControl(null, Validators.required)
  });

  titleimg = './assets/img/logosan.png';
  msgform = '';

  constructor(
    private router: Router,
    private http: HttpRequestService,
    private dialog: MatDialog,
    private translate: TranslateService,
    private session: BankingSessionService
  ) {}

  ngOnInit() {
  }

  /* login service */
  login(): void {

    try {
      const params = {
        'username' : this.loginForm.value.username,
        'password' : this.loginForm.value.password,
        'captchaResponse' : this.loginForm.value.captchaResponse
      };

      this.http.post('login', params, (data) => {
        if (data && data.coderror === 'OK') {
          if (this.session.get().passchange) {
            this.router.navigate(['passchange']);
          } else {
            this.router.navigate(['aviso']);
          }
        } else {
          this.translate.get('anms.login.invalid', {}).subscribe((res: string) => {
            const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res }});
          });
        }
      });
    } catch ( e ) {
      this.msgform = e.msgerror;
    }
  }

  // service called after reCaptch ended
  resolved(captchaResponse: string) {
  }

}
