import { Component, OnInit, OnDestroy, Output, EventEmitter, Input } from '@angular/core';
import { ICustomer } from '../customers.model';

@Component({
  selector: 'app-newcustomer',
  templateUrl: './newcustomer.component.html',
  styleUrls: ['./newcustomer.component.scss']
})
export class NewCustomerComponent implements OnInit, OnDestroy {
  @Input() customers: ICustomer[] = [];
  @Input() errorMsg: string;
  @Output() finish = new EventEmitter<ICustomer>();
  @Output() change = new EventEmitter<ICustomer>();
  @Output() cancel = new EventEmitter<void>();

  customer: ICustomer;

  constructor() { }

  ngOnInit() {
  }

  ngOnDestroy() {
  }

  changed(customer: ICustomer) {
    this.customer = customer;
    this.change.emit(this.customer);
  }

  finished() {
    this.finish.emit(this.customer);
  }

  canceled() {
    this.cancel.emit();
  }
}
