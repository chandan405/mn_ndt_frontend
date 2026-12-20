import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { PublicApiService } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { resolveMediaUrl } from '../../core/utils/media-url.util';
import { HeroComponent } from '../../shared/components/hero.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { ProjectItem } from '../../shared/models/domain.models';

@Component({
  selector: 'malla-project-detail-page',
  standalone: true,
  imports: [RouterLink, HeroComponent, LoadingIndicatorComponent],
  templateUrl: './project-detail.page.html',
})
export class ProjectDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly publicApi = inject(PublicApiService);
  private readonly seo = inject(SeoService);

  protected readonly loading = signal(true);
  protected readonly project = signal<ProjectItem | null>(null);

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const slug = params.get('slug') ?? '';
          this.loading.set(true);
          return this.publicApi.getProjectBySlug(slug).pipe(catchError(() => of(null)));
        }),
      )
      .subscribe((res) => {
        const data = res?.data ?? null;
        this.project.set(data);
        this.loading.set(false);
        if (data) {
          this.seo.update({ title: data.title, description: data.scopeSummary });
        }
      });
  }

  protected resolveUrl(url?: string): string {
    return resolveMediaUrl(url);
  }
}
