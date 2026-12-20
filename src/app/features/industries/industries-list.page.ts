import { Component, inject, OnInit, signal } from '@angular/core';
import { catchError, of } from 'rxjs';
import { PublicApiService } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { HeroComponent } from '../../shared/components/hero.component';
import { IndustryCardComponent } from '../../shared/components/industry-card.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { IndustryItem } from '../../shared/models/domain.models';

@Component({
  selector: 'malla-industries-list-page',
  standalone: true,
  imports: [HeroComponent, IndustryCardComponent, LoadingIndicatorComponent],
  templateUrl: './industries-list.page.html',
})
export class IndustriesListPage implements OnInit {
  private readonly publicApi = inject(PublicApiService);
  private readonly seo = inject(SeoService);

  protected readonly loading = signal(true);
  protected readonly industries = signal<IndustryItem[]>([]);

  ngOnInit(): void {
    this.seo.update({
      title: 'Industries We Serve | Malla NDT Pvt. Ltd.',
      description:
        'Aerospace, Defence, Oil & Gas, Power Plants, Steel, Cement, Refineries, Railways, Marine, Mining, Infrastructure, Civil Engineering & TPI.',
    });

    this.publicApi
      .getIndustries()
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        this.industries.set(res?.data ?? []);
        this.loading.set(false);
      });
  }
}
