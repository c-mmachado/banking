import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpResponse, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { MatDialog } from '@angular/material';

import { BankingSessionService } from './banking-session.module';
import { DialogBoxComponent } from './dialogBox/dialogBox.component';
import { NgxSpinnerService } from 'ngx-spinner';
import { TranslateService } from '@ngx-translate/core';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

    numSpinnerShows = 0;
    afterCloseSubscribe = null;

    constructor(
        private session: BankingSessionService,
        private dialog: MatDialog,
        private spinner: NgxSpinnerService,
        private translate: TranslateService
      ) {}

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        // add authorization header with Bearer/Digest/Basic auth credentials if available
        const LOGIN_REGEX = /\/login$/;
        const UPLOAD_REGEX1 = /\/upload$/;
        const UPLOAD_REGEX2 = /\/uploadfile$/;
        let authHeader = null;
        let isLogin = false;
        const localStorageData = this.session.init();
        this.spinner.show();
        if (this.numSpinnerShows < 0) {
           this.numSpinnerShows = 1;
        } else {
           this.numSpinnerShows++;
        }
        // console.log('spinner-0-> ' + this.numSpinnerShows);
        if (request.method.toUpperCase() !== 'GET') {
            if (UPLOAD_REGEX1.test(request.url) || UPLOAD_REGEX2.test(request.url)) {
                if (!request.headers.has('enctype')) {
                    request = request.clone({ headers: request.headers.set('enctype', 'multipart/form-data') });
                }
            } else {
                request.body.token = localStorageData.token;
                request.body.idioma = localStorageData.idioma;
            }
        }
        if ( LOGIN_REGEX.test(request.url) ) {
            isLogin = true;
            localStorageData.token = null;
            localStorageData.user = (request.body ? request.body.username : null);
            this.session.update(localStorageData);

            if (request.body && request.body.username) {
                const body = request.body;
                if ( body && body.password) {
                    const nonce = 0; // mirar RFC2069 - Digest Authentication
                    const opaque = 0;
                    const realm = 'banking';
                    const ha1 = `${localStorageData.user}:${realm}:${body.password}`;
                    const ha2 = `${request.method}:${request.url}`;
                    const response = `${ha1}:${nonce}:${ha2}`;
                    authHeader = `Digest username="${localStorageData.user}" realm="${realm}", nonce="${nonce}", opaque="${opaque}", uri="${request.url}", response="${response}"`;
                }
            }
        } else {
            if (localStorageData && localStorageData.token) {
                authHeader = `Bearer ${localStorageData.token}`;
            }
        }
        if (authHeader) {
            request = request.clone({
                setHeaders: {
                    Authorization: authHeader
                }
            });
        }
        return next.handle(request).pipe( // response
            map( (event: HttpEvent<any>) => {
                if ( event instanceof HttpResponse ) {
                    if ( event.status === 200 ) {
                        if ( LOGIN_REGEX.test(event.url) ) {
                            if ( !(event.body.coderror === undefined) && event.body.coderror === 'OK') {
                                localStorageData.token = event.body.token;
                                localStorageData.aplica = event.body.aplica;
                                localStorageData.passchange = event.body.passchange;
                                localStorageData.cdobjeto = event.body.cdobjeto;
                                localStorageData.name = event.body.name;
                                localStorageData.admin = event.body.admin;
                                // localStorageData.aplicaSustitution = event.body.;
                                this.session.update(localStorageData);

                            } else {
                                this.session.clear();
                            }
                        }
                    }
                }
                // console.log('spinner-1-> ' + this.numSpinnerShows);
                if (this.numSpinnerShows-- <= 0) {
                  this.spinner.hide();
                }
                return event;
            }),
            catchError((error: HttpErrorResponse) => {
                console.log(error);
                // console.log('spinner-2-> ' + this.numSpinnerShows);
                if (this.numSpinnerShows-- <= 0) {
                  this.spinner.hide();
                }
                this.translate.get('anms.dialog.serviceNotAvailable').subscribe(trans => {
                  const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'danger', text: trans} });
                });
                return throwError(error);
            }));
    }
}
