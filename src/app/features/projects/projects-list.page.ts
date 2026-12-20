import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { PublicApiService } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { HeroComponent } from '../../shared/components/hero.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { ProjectCardComponent } from '../../shared/components/project-card.component';
import { ProjectItem } from '../../shared/models/domain.models';

@Component({
  selector: 'malla-projects-list-page',
  standalone: true,
  imports: [RouterLink, HeroComponent, ProjectCardComponent, LoadingIndicatorComponent],
  templateUrl: './projects-list.page.html',
})
export class ProjectsListPage implements OnInit {
  private readonly publicApi = inject(PublicApiService);
  private readonly seo = inject(SeoService);

  protected readonly loading = signal(true);
  protected readonly projects = signal<ProjectItem[]>([]);

  ngOnInit(): void {
    this.seo.update({
      title: 'Projects & Case Studies | Malla NDT Pvt. Ltd.',
      description: 'Explore verified NDT inspection and engineering projects by Malla NDT Pvt. Ltd.',
    });

    this.publicApi
      .getProjects()
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        this.projects.set(res?.data ?? []);
        this.loading.set(false);
      });
  }
}
