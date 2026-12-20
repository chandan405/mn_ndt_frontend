import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'malla-hero',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './hero.component.html',
})
export class HeroComponent {
  readonly eyebrow = input<string>('');
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly primaryCtaLabel = input<string>('');
  readonly primaryCtaLink = input<string>('');
  readonly secondaryCtaLabel = input<string>('');
  readonly secondaryCtaLink = input<string>('');
  readonly backgroundImageUrl = input<string>('');
}
