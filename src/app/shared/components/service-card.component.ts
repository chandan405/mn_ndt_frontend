import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { resolveMediaUrl } from '../../core/utils/media-url.util';

@Component({
  selector: 'malla-service-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './service-card.component.html',
})
export class ServiceCardComponent {
  readonly code = input<string>('');
  readonly badge = input<string>('');
  readonly title = input.required<string>();
  readonly summary = input.required<string>();
  readonly link = input.required<string>();
  readonly imageUrl = input<string>('');

  protected readonly resolvedImage = computed(() => resolveMediaUrl(this.imageUrl()));
}
