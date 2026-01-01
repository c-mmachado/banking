import { ValidatorFn, AbstractControl } from '@angular/forms';

export function invalidNumber(): ValidatorFn {
    return (control: AbstractControl): {[key: string]: any} | null => {
      let invalid = true;
      if ( /^\d*$/.test(control.value) ) {
        invalid = false;
      } else if ( /^\d{1,3}(,\d{3})*$/.test(control.value) ) {
        invalid = false;
      }
      return invalid ? {'invalidNumber': {value: control.value}} : null;
    };
}

export function transformToNumber (num_text: string ): number {
    const aux = num_text.replace(/[,\.]/g, '');
    if ( /^[\d]*$/.test(aux) ) {
      return parseInt(aux, 10);
    } else {
      return -1;
    }
}
