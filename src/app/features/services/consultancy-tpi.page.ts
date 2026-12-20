import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { catchError, of } from 'rxjs';
import { PublicApiService } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { resolveMediaUrl } from '../../core/utils/media-url.util';
import { EnquiryFormComponent } from '../../shared/components/enquiry-form.component';
import { HeroComponent } from '../../shared/components/hero.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { ServiceItem } from '../../shared/models/domain.models';

@Component({
  selector: 'malla-consultancy-tpi-page',
  standalone: true,
  imports: [HeroComponent, EnquiryFormComponent, LoadingIndicatorComponent],
  templateUrl: './consultancy-tpi.page.html',
})
export class ConsultancyTpiPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly publicApi = inject(PublicApiService);
  private readonly seo = inject(SeoService);

  protected readonly loading = signal(true);
  protected readonly services = signal<ServiceItem[]>([]);
  protected readonly category = signal<'CONSULTANCY' | 'THIRD_PARTY_INSPECTION'>('CONSULTANCY');

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      const cat =
        (data['category'] as 'CONSULTANCY' | 'THIRD_PARTY_INSPECTION' | undefined) ??
        'CONSULTANCY';
      this.category.set(cat);
      this.seo.update({
        title: `${this.pageTitle()} | Malla NDT Pvt. Ltd.`,
        description: this.pageSubtitle(),
      });

      this.loading.set(true);
      this.publicApi
        .getServices(cat)
        .pipe(catchError(() => of(null)))
        .subscribe((res) => {
          this.services.set(res?.data ?? []);
          this.loading.set(false);
        });
    });
  }

  protected pageTitle(): string {
    return this.category() === 'CONSULTANCY'
      ? 'ASNT Level III Consultancy'
      : 'Third Party Inspection (TPI)';
  }

  protected pageSubtitle(): string {
    return this.category() === 'CONSULTANCY'
      ? 'Level III consultancy, NDT procedure preparation, certification support, inspection planning, and technical audits.'
      : 'Independent stage and final inspection services for fabrication, manufacturing, welding, and pressure equipment.';
  }

  protected defaultServiceLabel(): string {
    return this.category() === 'CONSULTANCY'
      ? 'ASNT Level III Consultancy'
      : 'Third Party Inspection (TPI)';
  }

  protected heroBackgroundImage(): string {
    return this.category() === 'CONSULTANCY'
      ? '/assets/images/services/consultancy-tpi.jpg'
      : '/images/ndt-jobs-for-ut.webp.webp';
  }

  protected resolveUrl(url: string): string {
    return resolveMediaUrl(url);
  }
}
