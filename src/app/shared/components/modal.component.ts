import { Component, input, output } from '@angular/core';

@Component({
  selector: 'malla-modal',
  standalone: true,
  templateUrl: './modal.component.html',
})
export class ModalComponent {
  readonly open = input<boolean>(false);
  readonly title = input<string>('');
  readonly closed = output<void>();
}
