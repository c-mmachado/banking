import { Component, ViewChild, ElementRef, Output, EventEmitter, forwardRef, OnInit } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';

const noop = () => {
};

export const CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR: any = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => BankingCaptchaComponent),
    multi: true
};

@Component({
  selector: 'app-banking-captcha',
  templateUrl: './banking-captcha.component.html',
  styleUrls: ['./banking-captcha.component.scss'],
  host: {'(resolved)': 'onChangeCallback($event)'},
  providers: [CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR]
})
export class BankingCaptchaComponent implements OnInit {

    @ViewChild('canvas') public canvas: ElementRef;
    @Output() resolved: EventEmitter<any> = new EventEmitter<any>(); // para llamar public del padre

    recaptchaReactive = 'testeo'; // campo a associar via ngModel o formControlName
    responseAsk = '';
    checkImNotRobot = false;

    respuesta = -1; // respuesta al recto
    recto_texto = ''; // recto

   // Placeholders for the callbacks which are later providesd by the Control Value Accessor
    private onTouchedCallback: () => void = noop;
    private onChangeCallback: (_: any) => void = noop;

    ngOnInit() {
        const max = 100;
        const min = 1;
        const num1 = Math.floor(Math.random() * (max - min)) + min;
        const num2 = Math.floor(Math.random() * (max - min)) + min;
        this.respuesta = num1 + num2;

        this.recto_texto = num1 + ' + ' + num2 + ' = ';
        const canvasElement = this.canvas.nativeElement;
        const ctx = canvasElement.getContext('2d');

        const width = 170;
        const height = 50;
        // tamaño
        ctx.canvas.width = width;
        ctx.canvas.height = height;

        // color de fondo
        ctx.fillStyle = 'whitesmoke';

        ctx.fillRect(0, 0, width, height);
        // puntos de distorsion
        ctx.setLineDash([7, 10]);
        ctx.lineDashOffset = 5;
        ctx.beginPath();
        let line = 0;
        for (let i = 0; i < (width); i++) {
            line = i * 5;
            ctx.moveTo(line, 0);
            ctx.lineTo(0, line);
        }
        ctx.stroke();

        // formato texto
        ctx.direction = 'ltr';
        // ctx.textAlign = 'center';
        // ctx.textBaseline = 'middle';
        ctx.font = '30px Arial'; //italic
        // texto posicion
        const x = (width / 9);
        const y = (height / 3) * 2;
        // color del borde del texto
        ctx.strokeStyle = 'yellow';
        // let texto = '55 + 65 = ';
        ctx.strokeText(this.recto_texto, x, y);
        // color del texto
        ctx.fillStyle = 'red';
        ctx.fillText(this.recto_texto, x, y);
    }

    // get accessor
    get value(): any {
        return this.recaptchaReactive;
    }

    // set accessor including call the onchange callback
    set value(value: any) {
        this.recaptchaReactive = 'ok'; // value
    }

    // Set touched on blur
    onBlur() {
        this.onTouchedCallback();
    }

    onChangeField() {
        // this.onChangeCallback(this.recaptchaReactive); // para o ngModel
        if (this.respuesta.toString() === this.responseAsk.trim() && this.checkImNotRobot ) {
            this.resolved.emit(this.recto_texto + this.responseAsk);
        } else {
          this.resolved.emit(null);
        }
    }

    // From ControlValueAccessor interface
    writeValue(value: any) {
        // alert("write value");
        if (value !== this.recaptchaReactive) {
            this.recaptchaReactive = value;
        }
    }

    // From ControlValueAccessor interface
    registerOnChange(fn: any) {
        // alert("register on change");
        this.onChangeCallback = fn;
    }

    // From ControlValueAccessor interface
    registerOnTouched(fn: any) {
        // alert("register on touched");
        this.onTouchedCallback = fn;
    }

}
