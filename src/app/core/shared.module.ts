import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule  } from '@angular/forms';
import { FileDropModule } from 'ngx-file-drop';

// import ngx-translate and the http loader
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

import { CustomMaterialModule } from '../core/custom.material.module';

import { BreadcrumComponent } from './breadcrum/breadcrum.component';
// import { DialogBoxComponent } from './dialogBox/dialogBox.component';
import { ConfirmationComponent } from './confirmation/confirmation.component';

@NgModule({
    imports: [
      CommonModule,
      CustomMaterialModule,
      TranslateModule,
      FormsModule,
      ReactiveFormsModule,
      FileDropModule
    ],
    declarations: [
      BreadcrumComponent,
      ConfirmationComponent
    ],
    providers: [],
    exports: [
      BreadcrumComponent,
      ConfirmationComponent
    ]
})
export class SharedModule {}
