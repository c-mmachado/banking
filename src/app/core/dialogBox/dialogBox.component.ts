import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material';

export interface ErrorDialogData {
  type: string;
  text: string;
  send?: boolean;
  subject?: string;
  content?: string;
}

@Component({
  selector: 'app-errores',
  templateUrl: './dialogBox.component.html',
  styleUrls: ['./dialogBox.component.scss']
})

export class DialogBoxComponent {

  constructor(
    public dialogRef: MatDialogRef<DialogBoxComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ErrorDialogData
  ) {
    dialogRef.disableClose = true;
  }

  onNoClick(): void {
    this.dialogRef.close();
  }

}
