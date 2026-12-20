import { Component, input } from '@angular/core';
import { resolveMediaUrl } from '../../core/utils/media-url.util';
import { TeamMemberItem } from '../models/domain.models';

@Component({
  selector: 'malla-team-card',
  standalone: true,
  templateUrl: './team-card.component.html',
})
export class TeamCardComponent {
  readonly member = input.required<TeamMemberItem>();

  protected resolveUrl(url?: string): string {
    return resolveMediaUrl(url);
  }
}
