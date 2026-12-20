import { Component, input } from '@angular/core';

@Component({
  selector: 'malla-loading-indicator',
  standalone: true,
  templateUrl: './loading-indicator.component.html',
})
export class LoadingIndicatorComponent {
  readonly label = input<string>('Loading...');
}
