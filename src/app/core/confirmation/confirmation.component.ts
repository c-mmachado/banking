import { Component, OnInit, OnDestroy } from '@angular/core';
import { Location } from '@angular/common';
import { MatDialog } from '@angular/material';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UploadEvent, UploadFile, FileSystemFileEntry, FileSystemDirectoryEntry } from 'ngx-file-drop';
import { TranslateService } from '@ngx-translate/core';

import { HttpRequestService} from '../../core/http-request.service';
import { IMeeting } from '../../bankingAccess/meetings/meetings.model';
import { DialogBoxComponent } from '../../core/dialogBox/dialogBox.component';
import { BankingSessionService, ISession } from '../../core/banking-session.module';

@Component({
  selector: 'app-confirmation',
  templateUrl: './confirmation.component.html',
  styleUrls: ['./confirmation.component.scss']
})
export class ConfirmationComponent implements OnInit, OnDestroy {
  filename: string;
  successMsg: string;
  errorMsg: string;
  meeting: IMeeting;
  user: ISession;

  afterCloseSubscribe = null; // handler del dialog box
  public fileSelected: File = null;
  public files: UploadFile[] = [];
  codeForm = this.formBuilder.group({
    cdtoken : [{value: '', disabled: false}, [Validators.required, Validators.minLength(10), , Validators.maxLength(10)]],
  });

  constructor(
    private location: Location,
    private http: HttpRequestService,
    private dialog: MatDialog,
    public session: BankingSessionService,
    private formBuilder: FormBuilder,
    private translate: TranslateService
  ) {}

  ngOnInit() {
    this.meeting = this.session.currentmeeting;
    this.user = <ISession>this.session.get();
    if (this.meeting === null) {
      this.http.post('currentjunta', {},
        (data) => {
          this.session.currentmeeting = <IMeeting>data;
          this.meeting = this.session.currentmeeting;
        }
      );
    }
  }

  ngOnDestroy() {
  }

  file(file: File) {
    if (file) {
      this.fileSelected = file;
    }
  }

  dropped(event: UploadEvent) {
    this.files = event.files;
    for (const droppedFile of event.files) {
      if (droppedFile.fileEntry.isFile) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {
          this.fileSelected = file;
        });
      } else {
        const fileEntry = droppedFile.fileEntry as FileSystemDirectoryEntry;
      }
    }
  }

  fileOver(event: any) {
  }

  fileLeave(event: any) {
  }

  onFileChanged(event: any) {
    const file = event.target.files[0];
    this.fileSelected = event.target.files[0];
  }

  confirm() {
    const formDataParam = new FormData();
    formDataParam.append('cdtoken', this.codeForm.get('cdtoken').value);
    if (this.user.aplica !== 'GES') {
      formDataParam.append('confirmationfile', this.fileSelected, this.fileSelected.name);
    }
    formDataParam.append('locale', this.session.languageSelected);
    this.http.post('confirm', formDataParam,
    (data) => {
      if (data && data.coderror === 'OK') {
        this.translate.get('anms.confirmation.sentok').subscribe(trans => {
          const dialogRef = this.dialog.open(DialogBoxComponent, {data: {type: 'info', text: trans} });
          this.afterCloseSubscribe = dialogRef.afterClosed().subscribe(result => {
              if (this.user.aplica !== 'GES') {
                this.fileSelected = null;
              }
              this.session.currentmeeting.confirmed = true;
          });
        });
      } else {
        if (data.numerror === '333') {
          this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: data.msgerror} });
        } else {
          this.translate.get('anms.confirmation.senterror').subscribe(trans => {
            this.dialog.open(DialogBoxComponent, {data: {type: 'error', text: trans} });
          });
        }
      }
    });
  }

  getErrorMessage(formgroup: FormGroup, field: string) {
    if ( formgroup.get(field).hasError('required') ) {
      return 'You must enter a value';
    } else if ( formgroup.get(field).hasError('invalidNumber') ) {
      return 'Invalid number';
    } else {
      return 'Invalid field';
    }
  }

  back() {
    this.location.back();
  }
}
