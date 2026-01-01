import { Component, OnInit, OnDestroy, Input, EventEmitter, Output } from '@angular/core';

import { ICustomer } from '../customers.model';

@Component({
  selector: 'app-customer',
  templateUrl: './customer.component.html',
  styleUrls: ['./customer.component.scss']
})

export class CustomerComponent implements OnInit, OnDestroy {
  @Input() customer: ICustomer;
  @Output() click = new EventEmitter<ICustomer>();
  @Output() remove = new EventEmitter<ICustomer>();

  constructor() { }

  ngOnInit() {
  }

  ngOnDestroy() {
  }

  clicked(customer: ICustomer) {
    this.click.emit(customer);
  }

  removed(customer: ICustomer) {
    this.remove.emit(customer);
  }
}
