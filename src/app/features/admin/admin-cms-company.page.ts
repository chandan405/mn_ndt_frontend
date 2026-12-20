import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { AdminApiService } from '../../core/services/admin-api.service';
import { ToastService } from '../../core/services/toast.service';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { CompanyProfile } from '../../shared/models/domain.models';

@Component({
  selector: 'malla-admin-company-cms-page',
  standalone: true,
  imports: [FormsModule, LoadingIndicatorComponent],
  templateUrl: './admin-cms-company.page.html',
})
export class AdminCompanyCmsPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly adminApi = inject(AdminApiService);
  private readonly toast = inject(ToastService);
  protected readonly authService = inject(AuthService);

  protected readonly mode = signal<'company' | 'cms'>('company');
  protected readonly loading = signal(true);
  protected readonly profile = signal<CompanyProfile | null>(null);
  protected readonly pages = signal<
    Array<{ _id: string; slug: string; title: string; subtitle?: string; status: string }>
  >([]);
  protected readonly seoEntries = signal<
    Array<{ _id: string; routePath: string; title: string; description: string; noIndex: boolean }>
  >([]);

  ngOnInit(): void {
    this.route.data.subscribe((d) => {
      const m = (d['mode'] as 'company' | 'cms' | undefined) ?? 'company';
      this.mode.set(m);
      this.loading.set(true);
      if (m === 'company') {
        this.adminApi.getCompanyProfile().subscribe({
          next: (res) => {
            this.profile.set(res.data.profile);
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
      } else {
        this.adminApi.getPages().subscribe((p) => this.pages.set(p.data));
        this.adminApi.getSeoEntries().subscribe({
          next: (s) => {
            this.seoEntries.set(s.data);
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
      }
    });
  }

  protected saveCompany(): void {
    const p = this.profile();
    if (!p) return;
    this.adminApi
      .updateCompanyProfile({
        companyName: p.companyName,
        tagline: p.tagline,
        vision: p.vision,
        aboutSummary: p.aboutSummary,
        primaryPhone: p.primaryPhone,
        primaryEmail: p.primaryEmail,
      })
      .subscribe(() => this.toast.success('Saved', 'Company profile updated.'));
  }

  protected savePage(page: { _id: string; slug: string; title: string; subtitle?: string }): void {
    this.adminApi
      .updatePage(page._id, { title: page.title, subtitle: page.subtitle })
      .subscribe(() => this.toast.success('Saved', `Updated /${page.slug}`));
  }

  protected saveSeo(entry: { routePath: string; title: string; description: string; noIndex: boolean }): void {
    this.adminApi
      .upsertSeo(entry)
      .subscribe(() => this.toast.success('SEO Saved', entry.routePath));
  }
}
