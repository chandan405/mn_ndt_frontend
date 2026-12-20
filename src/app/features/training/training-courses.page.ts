import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { PublicApiService } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { HeroComponent } from '../../shared/components/hero.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { ServiceCardComponent } from '../../shared/components/service-card.component';
import { TrainingCourseItem } from '../../shared/models/domain.models';

@Component({
  selector: 'malla-training-courses-page',
  standalone: true,
  imports: [RouterLink, HeroComponent, ServiceCardComponent, LoadingIndicatorComponent],
  templateUrl: './training-courses.page.html',
})
export class TrainingCoursesPage implements OnInit {
  private readonly publicApi = inject(PublicApiService);
  private readonly seo = inject(SeoService);

  protected readonly loading = signal(true);
  protected readonly courses = signal<TrainingCourseItem[]>([]);

  ngOnInit(): void {
    this.seo.update({
      title: 'NDT Training Courses | Malla NDT Pvt. Ltd.',
      description: 'Browse UT, MT, PT, RT, and ECT Level II NDT training courses.',
    });

    this.publicApi
      .getTrainingCourses()
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        this.courses.set(res?.data ?? []);
        this.loading.set(false);
      });
  }
}
