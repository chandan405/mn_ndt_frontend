import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { PublicApiService } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { resolveMediaUrl } from '../../core/utils/media-url.util';
import { EnquiryFormComponent } from '../../shared/components/enquiry-form.component';
import { HeroComponent } from '../../shared/components/hero.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { ServiceCardComponent } from '../../shared/components/service-card.component';
import { NdtServiceItem } from '../../shared/models/domain.models';

@Component({
  selector: 'malla-ndt-detail-page',
  standalone: true,
  imports: [
    RouterLink,
    HeroComponent,
    EnquiryFormComponent,
    ServiceCardComponent,
    LoadingIndicatorComponent,
  ],
  templateUrl: './ndt-detail.page.html',
})
export class NdtDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly publicApi = inject(PublicApiService);
  private readonly seo = inject(SeoService);

  protected readonly loading = signal(true);
  protected readonly service = signal<NdtServiceItem | null>(null);

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const slug = params.get('slug') ?? '';
          this.loading.set(true);
          return this.publicApi.getNdtServiceBySlug(slug).pipe(catchError(() => of(null)));
        }),
      )
      .subscribe((res) => {
        const data = res?.data ?? null;
        this.service.set(data);
        this.loading.set(false);
        if (data) {
          this.seo.update({
            title: `${data.title} | Malla NDT Pvt. Ltd.`,
            description: data.introduction,
            canonicalPath: `/ndt-services/${data.slug}`,
          });
        }
      });
  }

  protected resolveUrl(url?: string): string {
    return resolveMediaUrl(url);
  }
}
