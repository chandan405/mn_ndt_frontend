import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { PublicApiService } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { HeroComponent } from '../../shared/components/hero.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { TrainingCourseItem } from '../../shared/models/domain.models';

@Component({
  selector: 'malla-training-course-detail-page',
  standalone: true,
  imports: [RouterLink, DatePipe, HeroComponent, LoadingIndicatorComponent],
  templateUrl: './training-course-detail.page.html',
})
export class TrainingCourseDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly publicApi = inject(PublicApiService);
  private readonly seo = inject(SeoService);

  protected readonly loading = signal(true);
  protected readonly course = signal<TrainingCourseItem | null>(null);

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const slug = params.get('slug') ?? '';
          this.loading.set(true);
          return this.publicApi.getTrainingCourseBySlug(slug).pipe(catchError(() => of(null)));
        }),
      )
      .subscribe((res) => {
        const data = res?.data ?? null;
        this.course.set(data);
        this.loading.set(false);
        if (data) {
          this.seo.update({
            title: `${data.title} | Malla NDT Training`,
            description: data.summary,
          });
        }
      });
  }
}
