import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HttpRequestService {

  urlService: string  = environment.apiEndpoint;

  constructor(
    private http: HttpClient
  ) {}

  get(nameService: string, params?: any, handlerOK?: (data: any) => void, handlerError?: (err: any) => void)  {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.keys(params).forEach(key => searchParams.append(key, params[key]));
    }
    return this.http.get(this.urlService + nameService + (params ? '?' + searchParams : '')).subscribe((data) => {
      if ( !(handlerOK === undefined) &&  handlerOK != null ) {
        handlerOK(data);
      }
    },
    (err: HttpErrorResponse) => {
      if (!(handlerError === undefined) &&  handlerError != null ) {
        handlerError(err);
      }
    });
  }

  post(nameService: string, params?: any, handlerOK?: (data: any) => void, handlerError?: (err: any) => void) {
    return this.http.post(this.urlService + nameService, params).subscribe(
      (data: any) => {
        if (!(handlerOK === undefined) &&  handlerOK != null ) {
          handlerOK(data);
        }
      },
      (err: HttpErrorResponse) => {
        if (!(handlerError === undefined) &&  handlerError != null ) {
          handlerError(err);
        }
      }
    );
  }

}
