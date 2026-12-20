import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { PublicApiService } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { resolveMediaUrl } from '../../core/utils/media-url.util';
import { HeroComponent } from '../../shared/components/hero.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { TestimonialCardComponent } from '../../shared/components/testimonial-card.component';
import { ClientItem, TestimonialItem } from '../../shared/models/domain.models';

@Component({
  selector: 'malla-clients-page',
  standalone: true,
  imports: [RouterLink, HeroComponent, TestimonialCardComponent, LoadingIndicatorComponent],
  templateUrl: './clients.page.html',
})
export class ClientsPage implements OnInit {
  private readonly publicApi = inject(PublicApiService);
  private readonly seo = inject(SeoService);

  protected readonly loading = signal(true);
  protected readonly clients = signal<ClientItem[]>([]);
  protected readonly testimonials = signal<TestimonialItem[]>([]);

  ngOnInit(): void {
    this.seo.update({
      title: 'Clients | Malla NDT Pvt. Ltd.',
      description: 'Verified industrial clients and sector references of Malla NDT Pvt. Ltd.',
    });

    forkJoin({
      clients: this.publicApi.getClients().pipe(catchError(() => of(null))),
      testimonials: this.publicApi.getTestimonials().pipe(catchError(() => of(null))),
    }).subscribe(({ clients, testimonials }) => {
      this.clients.set(clients?.data ?? []);
      this.testimonials.set(testimonials?.data ?? []);
      this.loading.set(false);
    });
  }

  protected resolveUrl(url?: string): string {
    return resolveMediaUrl(url);
  }

  protected initials(name: string): string {
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');
  }
}
