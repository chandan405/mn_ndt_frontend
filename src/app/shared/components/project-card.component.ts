import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectItem } from '../models/domain.models';

@Component({
  selector: 'malla-project-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './project-card.component.html',
})
export class ProjectCardComponent {
  readonly project = input.required<ProjectItem>();
}
