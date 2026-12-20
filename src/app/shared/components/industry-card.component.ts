import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'malla-industry-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './industry-card.component.html',
})
export class IndustryCardComponent {
  readonly name = input.required<string>();
  readonly description = input.required<string>();
  readonly link = input.required<string>();
}
