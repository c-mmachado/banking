import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { trigger, style, transition, animate, state } from '@angular/animations';
import { FormGroup, FormControl, Validators, ValidationErrors } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { MatDialog } from '@angular/material';
import { Location } from '@angular/common';

import { HttpRequestService} from '../../core/http-request.service';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';
import { BankingSessionService } from '../../core/banking-session.module';

@Component({
  selector: 'app-passchange',
  templateUrl: './passchange.component.html',
  styleUrls: ['./passchange.component.scss'],
  animations: [
    trigger('simpleFadeAnimation', [
      state('in', style({opacity: 1})),
      transition(':enter', [style({opacity: 0}), animate(1000)]),
      transition(':leave', [style({opacity: 0}), animate(600)])
    ])
  ]
})
export class PasschangeComponent implements OnInit {

  errorMessage = null;
  afterCloseSubscribe = null;

  passchangeForm = new FormGroup({
    'currentpass': new FormControl('', [Validators.required, Validators.minLength(8), Validators.maxLength(20)]),
    'newpass': new FormControl('', [Validators.required, Validators.minLength(8), Validators.maxLength(20),
                                    Validators.pattern('^(?=.*\\d)(?=.*[a-z])(?=.*[A-Z]).{8,20}$')]),
    'repass': new FormControl('',  [Validators.required, Validators.minLength(8), Validators.maxLength(20),
                                    Validators.pattern('^(?=.*\\d)(?=.*[a-z])(?=.*[A-Z]).{8,20}$')])
  });

  constructor(
    private router: Router,
    private location: Location,
    private translate: TranslateService,
    private dialog: MatDialog,
    private http: HttpRequestService,
    public session: BankingSessionService
  ) { }

  ngOnInit() {
  }

  checkRetypedpass (): ValidationErrors  {
    if (this.passchangeForm.controls['repass'].value !== this.passchangeForm.controls['newpass'].value) {
        alert('no coinciden passws entrada y repetida');
      return null;
    } else {
      return null;
    }
  }

  getErrorMessage(formgroup: FormGroup, field: string) {
    if ( formgroup.get(field).hasError('required') ) {
        return 'anms.common.error.required';
    } else if ( formgroup.get(field).hasError('minlength') ) {
        return 'anms.common.error.minlength';
    } else if ( formgroup.get(field).hasError('maxlength') ) {
        return 'anms.common.error.maxlength';
    } else if ( formgroup.get(field).hasError('pattern') ) {
        return 'anms.common.error.pattern';
    } else if ( formgroup.get(field).hasError('noiguales') ) {
        return 'anms.common.error.equalPasswd' ;
    } else {
        return 'anms.common.error.invalid';
    }
  }

  changePass() {
    this.http.post('passchange', {currentpass: this.passchangeForm.controls['currentpass'].value,
      newpass: this.passchangeForm.controls['newpass'].value, repass: this.passchangeForm.controls['repass'].value},
      (data) => {
        if (data && data.coderror === 'OK') {
          this.translate.get('anms.passchange.passchange.ok', {}).subscribe((res: string) => {
            const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: res }});
            this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
              if (this.session.get().passchange) {
                const localStorageData = this.session.get();
                localStorageData.passchange = false;
                this.session.update(localStorageData);
                this.router.navigate(['aviso']);
              } else {
                this.location.back();
              }
            });
          });
        } else {
          this.translate.get('anms.passchange.passchange.' + data.funccode, {}).subscribe((res: string) => {
            if (res === 'anms.passchange.passchange.' + data.funccode) {
              this.translate.get('anms.passchange.passchange.nok', {}).subscribe((res2: string) => {
                const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res2 }});
              });
            } else {
                const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: res }});
            }
          });
        }
      });
  }

  back() {
    this.location.back();
  }

}
