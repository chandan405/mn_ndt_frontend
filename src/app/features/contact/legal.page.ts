import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SeoService } from '../../core/services/seo.service';
import { HeroComponent } from '../../shared/components/hero.component';

@Component({
  selector: 'malla-legal-page',
  standalone: true,
  imports: [HeroComponent],
  templateUrl: './legal.page.html',
})
export class LegalPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  protected readonly mode = signal<'privacy' | 'terms'>('privacy');

  ngOnInit(): void {
    this.route.data.subscribe((d) => {
      const m = (d['mode'] as 'privacy' | 'terms' | undefined) ?? 'privacy';
      this.mode.set(m);
      this.seo.update({
        title: m === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions',
        description: 'Malla NDT Pvt. Ltd. legal and governance policy.',
      });
    });
  }
}
