import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-not-found',
  templateUrl: './not-found.component.html',
  styleUrls: ['./not-found.component.scss']
})
export class NotFoundComponent {
  page = '';

  constructor(
    private location: Location,
    private translate: TranslateService
  ) {
    this.page = window.location.href;
  }

  back() {
    this.location.back();
  }
}
