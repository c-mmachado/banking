import { Component, Input } from '@angular/core';

export interface IdataTracking {
  name: string;
  nif: string;
  shares: number;
  capture: number;
  capital: number;
}

@Component({
  selector: 'app-table-tracking',
  templateUrl: './table-tracking.component.html',
  styleUrls: ['./table-tracking.component.scss']
})
export class TableTrackingComponent {

  @Input() tableDS: IdataTracking;

  tableCols = ['name', 'nif', 'shares', 'capture', 'capital'];

  constructor() {}

}
