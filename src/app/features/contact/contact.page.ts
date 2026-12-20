import { Component, inject, OnInit, signal } from '@angular/core';
import { catchError, of } from 'rxjs';
import { PublicApiService } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { ContactFormComponent } from '../../shared/components/contact-form.component';
import { HeroComponent } from '../../shared/components/hero.component';
import { CompanyProfile } from '../../shared/models/domain.models';

@Component({
  selector: 'malla-contact-page',
  standalone: true,
  imports: [HeroComponent, ContactFormComponent],
  templateUrl: './contact.page.html',
})
export class ContactPage implements OnInit {
  private readonly publicApi = inject(PublicApiService);
  private readonly seo = inject(SeoService);
  protected readonly profile = signal<CompanyProfile | null>(null);

  ngOnInit(): void {
    this.seo.update({
      title: 'Contact Us | Malla NDT Pvt. Ltd.',
      description: 'Contact Malla NDT Pvt. Ltd. offices in Odisha and Gujarat.',
    });
    this.publicApi
      .getCompanyProfile()
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        if (res?.data) this.profile.set(res.data);
      });
  }
}
