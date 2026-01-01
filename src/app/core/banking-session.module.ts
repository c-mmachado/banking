import { NgModule, ModuleWithProviders, Injectable, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { IMeeting } from '../bankingAccess/meetings/meetings.model';

export interface ISession {
  token: string;
  idioma: string;
  user: string;
  name: string;
  aplica: string;
  passchange: boolean;
  cdobjeto: string;
  admin?: boolean;
  userSustitution?: string;
  aplicaSustitution?: string;
}

@Injectable({ providedIn: 'root' })
export class BankingSessionService implements OnInit {
  localStorageName = 'banking';
  availableLanguages  = [{text: 'ES', value : 'es'}, {text: 'EN', value: 'en'}];
  languageSelected = 'es';
  currentmeeting: IMeeting = null;

  private dataObs$ = new Subject(); // observable

  constructor(
    private translate: TranslateService,
    private router: Router
  ) {}

  ngOnInit() {
    this.translate.setDefaultLang(this.languageSelected); // the default language by ngx-translate
  }

  get(): ISession {
    let localStorageData: any = JSON.parse(localStorage.getItem(this.localStorageName)) as ISession;
    if (localStorageData == null) {
      localStorageData = { token: null, idioma: 'es', user: '', name : '', aplica: '',
                            passchange: false, cdobjeto: null, admin: false, userSustitution: null};
    }
    return localStorageData;
  }

  getAvailableLanguages() {
    return this.availableLanguages;
  }

  getLanguageSelected() {
    return this.languageSelected;
  }

  getLanguageLocaleSelected() {
    return (this.get().idioma === 'en' ? 'en-GB' : 'es-ES');
  }

  init() {
    const localStorageData = this.get();
    this.languageSelected = localStorageData.idioma.toLowerCase();
    this.translate.use(this.languageSelected.toLowerCase()); // change language by ngx-translate
    return localStorageData;
  }

  update(localStorageData: ISession) {
    localStorage.setItem(this.localStorageName, JSON.stringify(localStorageData));
    this.updateData(localStorageData);  // observable
  }

  updateLanguage(language: string) {
    const localStorageData = this.get();
    localStorageData.idioma = language;
    this.languageSelected = language;
    this.update(localStorageData);
    this.translate.use(language); // cambia el idioma ngx-translate
  }

  updateUserSubstitution(userid: string, aplica: string) {
    const localStorageData = this.get();
    localStorageData.userSustitution = userid;
    localStorageData.aplicaSustitution = aplica;
    this.update(localStorageData);
  }

  removeUserSubstitution() {
    const localStorageData = this.get();
    localStorageData.userSustitution = null;
    this.update(localStorageData);
  }

  getSubstAplica(): string {
    const localStorageData = this.get();
    return localStorageData.aplicaSustitution;
  }

  clear() {
    const localStorageData = this.get();
    localStorageData.token = null;
    localStorageData.name = null;
    localStorageData.aplica = null;
    localStorageData.passchange = false;
    localStorageData.cdobjeto = null;
    localStorageData.admin = false;
    localStorageData.aplicaSustitution = null;
    localStorageData.userSustitution = null;
    this.update(localStorageData);
  }

  validSession() {
    const localStorageData = this.get();
    if (localStorageData.token != null) {
      return true;
    } else {
      return false;
    }
  }

  getData() { // retorna um observer para se poder subscrever mudanzas de lenguage
    return this.dataObs$;
  }

  updateData(data: any) {  // Publica eventos de actualizacion de session
    this.dataObs$.next(data);
  }

  logoff() {
      this.clear();
      this.router.navigate(['login']);
  }

}

@NgModule({})
export class BankingSessionModule {
  static forRoot(): ModuleWithProviders {
    return {
      ngModule: BankingSessionModule,
      providers: [BankingSessionService]
    };
  }
}
