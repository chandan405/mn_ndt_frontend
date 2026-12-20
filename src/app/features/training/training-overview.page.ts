import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { PublicApiService } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { HeroComponent } from '../../shared/components/hero.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { TrainingBatchItem, TrainingCourseItem } from '../../shared/models/domain.models';

@Component({
  selector: 'malla-training-overview-page',
  standalone: true,
  imports: [RouterLink, DatePipe, HeroComponent, LoadingIndicatorComponent],
  templateUrl: './training-overview.page.html',
})
export class TrainingOverviewPage implements OnInit {
  private readonly publicApi = inject(PublicApiService);
  private readonly seo = inject(SeoService);

  protected readonly loading = signal(true);
  protected readonly courses = signal<TrainingCourseItem[]>([]);
  protected readonly batches = signal<TrainingBatchItem[]>([]);

  ngOnInit(): void {
    this.seo.update({
      title: 'NDT Training | Malla NDT Pvt. Ltd.',
      description: 'UT, MT, PT, RT, and ECT Level II NDT training courses, schedules, and registration.',
    });

    forkJoin({
      courses: this.publicApi.getTrainingCourses().pipe(catchError(() => of(null))),
      batches: this.publicApi.getTrainingBatches().pipe(catchError(() => of(null))),
    }).subscribe(({ courses, batches }) => {
      this.courses.set(courses?.data ?? []);
      this.batches.set(batches?.data ?? []);
      this.loading.set(false);
    });
  }
}
