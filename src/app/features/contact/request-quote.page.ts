import { Component, inject, OnInit } from '@angular/core';
import { SeoService } from '../../core/services/seo.service';
import { EnquiryFormComponent } from '../../shared/components/enquiry-form.component';
import { HeroComponent } from '../../shared/components/hero.component';

@Component({
  selector: 'malla-request-quote-page',
  standalone: true,
  imports: [HeroComponent, EnquiryFormComponent],
  templateUrl: './request-quote.page.html',
})
export class RequestQuotePage implements OnInit {
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.update({
      title: 'Request a Quote | Malla NDT Pvt. Ltd.',
      description: 'Submit an NDT inspection, consultancy, TPI, or training quote enquiry.',
    });
  }
}
