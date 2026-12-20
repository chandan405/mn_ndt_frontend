import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { PublicApiService } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { HeroComponent } from '../../shared/components/hero.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { TeamCardComponent } from '../../shared/components/team-card.component';
import { CompanyProfile, TeamMemberItem } from '../../shared/models/domain.models';

export type AboutSection =
  | 'company-profile'
  | 'vision-mission'
  | 'leadership'
  | 'our-team'
  | 'quality-policy'
  | 'safety-commitment';

@Component({
  selector: 'malla-about-page',
  standalone: true,
  imports: [RouterLink, HeroComponent, TeamCardComponent, LoadingIndicatorComponent],
  templateUrl: './about.page.html',
})
export class AboutPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly publicApi = inject(PublicApiService);
  private readonly seo = inject(SeoService);

  protected readonly loading = signal(true);
  protected readonly section = signal<AboutSection>('company-profile');
  protected readonly profile = signal<CompanyProfile | null>(null);
  protected readonly team = signal<TeamMemberItem[]>([]);

  protected readonly tabs: Array<{ key: AboutSection; label: string; imageUrl: string }> = [
    { key: 'company-profile', label: 'Company Profile', imageUrl: '/images/image-869.jpg' },
    {
      key: 'vision-mission',
      label: 'Vision & Mission',
      imageUrl: '/images/what-is-non-destructive-testing.jpg',
    },
    { key: 'leadership', label: 'Leadership', imageUrl: '/assets/images/gallery/industrial-event.jpg' },
    {
      key: 'our-team',
      label: 'Our Team',
      imageUrl: '/assets/images/gallery/field-inspection-service.jpg',
    },
    {
      key: 'quality-policy',
      label: 'Quality Policy',
      imageUrl: '/assets/images/services/consultancy-tpi.jpg',
    },
    {
      key: 'safety-commitment',
      label: 'Safety Commitment',
      imageUrl: '/images/ndt-jobs-for-ut.webp.webp',
    },
  ];

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      const sec = (data['section'] as AboutSection | undefined) ?? 'company-profile';
      this.section.set(sec);
      this.seo.update({
        title: `${this.heroTitle()} | Malla NDT Pvt. Ltd.`,
        description: `Learn about Malla NDT Pvt. Ltd. — ${this.heroTitle()}.`,
        canonicalPath: `/about/${sec}`,
      });
    });

    forkJoin({
      profile: this.publicApi.getCompanyProfile().pipe(catchError(() => of(null))),
      team: this.publicApi.getTeam().pipe(catchError(() => of(null))),
    }).subscribe(({ profile, team }) => {
      if (profile?.data) this.profile.set(profile.data);
      if (team?.data) this.team.set(team.data);
      this.loading.set(false);
    });
  }

  protected heroTitle(): string {
    return this.tabs.find((t) => t.key === this.section())?.label ?? 'Company Profile';
  }

  protected heroBackgroundImage(): string {
    return this.tabs.find((t) => t.key === this.section())?.imageUrl ?? '/images/image-869.jpg';
  }
}
