import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { catchError, of } from 'rxjs';
import { PublicApiService } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { HeroComponent } from '../../shared/components/hero.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { SearchComponent } from '../../shared/components/search.component';
import { ServiceCardComponent } from '../../shared/components/service-card.component';
import { NdtCategory, NdtServiceItem } from '../../shared/models/domain.models';

const CATEGORY_META: Record<
  NdtCategory,
  { title: string; subtitle: string; imageUrl: string }
> = {
  CONVENTIONAL_NDT: {
    title: 'Conventional NDT Services',
    subtitle:
      'Ultrasonic, Magnetic Particle, Liquid Penetrant, Visual, Thickness Measurement, Vacuum Box, Hardness, and Video Borescope inspections.',
    imageUrl: '/assets/images/services/conventional-ndt.jpg',
  },
  ADVANCED_NDT: {
    title: 'Advanced & Specialised NDT',
    subtitle:
      'PAUT, TOFD, Eddy Current Testing, Radiographic Testing, Positive Material Identification, and Stress Relieving.',
    imageUrl: '/images/1-IMG-1-.webp',
  },
  CIVIL_NDT: {
    title: 'Civil NDT & Structural Health Assessment',
    subtitle:
      'Non-destructive concrete diagnostics including UPV, Rebound Hammer, Half-Cell Potential, Rebar Locator, and Structural Condition Assessment.',
    imageUrl: '/assets/images/services/civil-ndt.jpg',
  },
  CONDITION_MONITORING: {
    title: 'Condition Monitoring Services',
    subtitle:
      'Pipeline & vessel thickness monitoring, vibration analysis, noise monitoring, drone monitoring, and infrared thermography.',
    imageUrl: '/assets/images/gallery/field-inspection-service.jpg',
  },
};

@Component({
  selector: 'malla-service-category-page',
  standalone: true,
  imports: [HeroComponent, ServiceCardComponent, SearchComponent, LoadingIndicatorComponent],
  templateUrl: './service-category.page.html',
})
export class ServiceCategoryPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly publicApi = inject(PublicApiService);
  private readonly seo = inject(SeoService);

  protected readonly category = signal<NdtCategory>('CONVENTIONAL_NDT');
  protected readonly items = signal<NdtServiceItem[]>([]);
  protected readonly loading = signal(true);
  protected readonly searchTerm = signal('');

  protected readonly meta = computed(() => CATEGORY_META[this.category()]);
  protected readonly filteredItems = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) return this.items();
    return this.items().filter(
      (i) =>
        i.title.toLowerCase().includes(term) ||
        i.code.toLowerCase().includes(term) ||
        i.introduction.toLowerCase().includes(term),
    );
  });

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      const cat = (data['category'] as NdtCategory | undefined) ?? 'CONVENTIONAL_NDT';
      this.category.set(cat);
      const info = CATEGORY_META[cat];
      this.seo.update({
        title: `${info.title} | Malla NDT Pvt. Ltd.`,
        description: info.subtitle,
      });

      this.loading.set(true);
      this.publicApi
        .getNdtServices(cat)
        .pipe(catchError(() => of(null)))
        .subscribe((res) => {
          this.items.set(res?.data ?? []);
          this.loading.set(false);
        });
    });
  }
}
