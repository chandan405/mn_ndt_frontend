import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { PublicApiService } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { resolveMediaUrl } from '../../core/utils/media-url.util';
import { HeroComponent } from '../../shared/components/hero.component';
import { IndustryCardComponent } from '../../shared/components/industry-card.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { ServiceCardComponent } from '../../shared/components/service-card.component';
import {
  ClientItem,
  CompanyProfile,
  GalleryItem,
  IndustryItem,
  NdtServiceItem,
} from '../../shared/models/domain.models';

@Component({
  selector: 'malla-home-page',
  standalone: true,
  imports: [
    RouterLink,
    HeroComponent,
    ServiceCardComponent,
    IndustryCardComponent,
    LoadingIndicatorComponent,
  ],
  templateUrl: './home.page.html',
})
export class HomePage implements OnInit {
  private readonly publicApi = inject(PublicApiService);
  private readonly seo = inject(SeoService);

  protected readonly loading = signal(true);
  protected readonly profile = signal<CompanyProfile | null>(null);
  protected readonly featuredNdt = signal<NdtServiceItem[]>([]);
  protected readonly industries = signal<IndustryItem[]>([]);
  protected readonly galleryItems = signal<GalleryItem[]>([]);
  protected readonly clients = signal<ClientItem[]>([]);

  protected readonly defaultWhyChooseUs = [
    'Experienced ASNT Level III professionals',
    'Qualified and skilled inspection team',
    'Modern NDT equipment and techniques',
    'Quick and accurate report delivery',
    'Competitive pricing',
    'PAN India service support',
    'Strong industrial safety compliance',
    'Customer-focused approach',
  ];

  protected readonly servicePillars = [
    {
      code: 'CNDT',
      badge: 'Core Methods',
      title: 'Conventional NDT',
      summary: 'UT, MT, PT, VT, Ultrasonic Thickness Measurement, Vacuum Box, Hardness, and Video Borescope.',
      imageUrl: '/assets/images/services/conventional-ndt.jpg',
      route: '/services/conventional-ndt',
    },
    {
      code: 'ANDT',
      badge: 'Specialised',
      title: 'Advanced & Specialised NDT',
      summary: 'PAUT, TOFD, Eddy Current Testing (ECT), Radiographic Testing (RT), PMI, and Heat Treatment.',
      imageUrl: '/assets/images/services/advanced-ndt.jpg',
      route: '/services/advanced-ndt',
    },
    {
      code: 'CIVIL',
      badge: 'Structural Health',
      title: 'Civil NDT & Structural Assessment',
      summary: 'UPV, Rebound Hammer, Half-Cell Potential, Rebar Locator, Concrete Thickness & Core Coordination.',
      imageUrl: '/assets/images/services/civil-ndt.jpg',
      route: '/services/civil-ndt',
    },
    {
      code: 'CM',
      badge: 'Predictive',
      title: 'Condition Monitoring',
      summary: 'Pipeline & Vessel Thickness Monitoring, Vibration Analysis, Noise Monitoring, Drone & Thermography.',
      imageUrl: '/assets/images/gallery/field-inspection-service.jpg',
      route: '/services/condition-monitoring',
    },
    {
      code: 'L-III',
      badge: 'Advisory',
      title: 'Level III Consultancy',
      summary: 'NDT procedure preparation, written practice support, inspection planning, and technical audits.',
      imageUrl: '/assets/images/services/consultancy-tpi.jpg',
      route: '/services/consultancy',
    },
    {
      code: 'TPI',
      badge: 'Surveillance',
      title: 'Third Party Inspection',
      summary: 'Independent stage and final inspection for fabrication, manufacturing, welding, and pressure equipment.',
      imageUrl: '/assets/images/gallery/ndt-machines.jpg',
      route: '/services/third-party-inspection',
    },
  ];

  ngOnInit(): void {
    this.seo.update({
      title: 'Malla NDT Pvt. Ltd. | Precision in Inspection. Confidence in Integrity.',
      description:
        'Malla NDT Pvt. Ltd. provides Conventional & Advanced NDT, Civil NDT, Third Party Inspection, ASNT Level III Consultancy, and NDT Training across India.',
      canonicalPath: '/',
    });

    forkJoin({
      profile: this.publicApi.getCompanyProfile().pipe(catchError(() => of(null))),
      ndt: this.publicApi.getNdtServices().pipe(catchError(() => of(null))),
      industries: this.publicApi.getIndustries().pipe(catchError(() => of(null))),
      gallery: this.publicApi.getGallery().pipe(catchError(() => of(null))),
      clients: this.publicApi.getClients().pipe(catchError(() => of(null))),
    }).subscribe(({ profile, ndt, industries, gallery, clients }) => {
      if (profile?.data) this.profile.set(profile.data);
      if (ndt?.data) this.featuredNdt.set(ndt.data.slice(0, 6));
      if (industries?.data) this.industries.set(industries.data);
      if (gallery?.data) this.galleryItems.set(gallery.data);
      if (clients?.data) this.clients.set(clients.data);
      this.loading.set(false);
    });
  }

  protected resolveUrl(url?: string): string {
    return resolveMediaUrl(url);
  }
}
