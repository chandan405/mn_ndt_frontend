import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { catchError, of } from 'rxjs';
import { PublicApiService } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { resolveMediaUrl } from '../../core/utils/media-url.util';
import { HeroComponent } from '../../shared/components/hero.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { ModalComponent } from '../../shared/components/modal.component';
import { SearchComponent } from '../../shared/components/search.component';
import { GalleryCategory, GalleryItem } from '../../shared/models/domain.models';

const GALLERY_TABS: Array<{ key: GalleryCategory | 'ALL'; label: string }> = [
  { key: 'ALL', label: 'All Gallery' },
  { key: 'TRAINING', label: 'NDT Training' },
  { key: 'MACHINES', label: 'Machines & Equipment' },
  { key: 'EVENTS', label: 'Events & Seminars' },
  { key: 'SERVICES', label: 'Field Services' },
];

@Component({
  selector: 'malla-gallery-page',
  standalone: true,
  imports: [DatePipe, HeroComponent, SearchComponent, ModalComponent, LoadingIndicatorComponent],
  templateUrl: './gallery.page.html',
})
export class GalleryPage implements OnInit {
  private readonly publicApi = inject(PublicApiService);
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);

  protected readonly tabs = GALLERY_TABS;
  protected readonly loading = signal(true);
  protected readonly items = signal<GalleryItem[]>([]);
  protected readonly activeCategory = signal<GalleryCategory | 'ALL'>('ALL');
  protected readonly searchTerm = signal('');
  protected readonly selectedItem = signal<GalleryItem | null>(null);

  protected readonly filteredItems = computed(() => {
    const cat = this.activeCategory();
    const term = this.searchTerm().trim().toLowerCase();
    return this.items().filter((item) => {
      if (cat !== 'ALL' && item.category !== cat) return false;
      if (!term) return true;
      return (
        item.title.toLowerCase().includes(term) ||
        (item.description ?? '').toLowerCase().includes(term) ||
        (item.location ?? '').toLowerCase().includes(term)
      );
    });
  });

  ngOnInit(): void {
    this.seo.update({
      title: 'Gallery — Training, Machines, Events & Services | Malla NDT Pvt. Ltd.',
      description:
        'Photos of Malla NDT training laboratories, NDT inspection equipment and machines, seminars, events, and field inspection services.',
      canonicalPath: '/gallery',
    });

    const catParam = this.route.snapshot.queryParamMap.get('category')?.toUpperCase();
    if (
      catParam === 'TRAINING' ||
      catParam === 'MACHINES' ||
      catParam === 'EVENTS' ||
      catParam === 'SERVICES'
    ) {
      this.activeCategory.set(catParam);
    }

    this.publicApi
      .getGallery()
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        this.items.set(res?.data ?? []);
        this.loading.set(false);
      });
  }

  protected selectCategory(cat: GalleryCategory | 'ALL'): void {
    this.activeCategory.set(cat);
  }

  protected resolveUrl(url: string): string {
    return resolveMediaUrl(url);
  }

  protected categoryLabel(cat: GalleryCategory): string {
    const map: Record<GalleryCategory, string> = {
      TRAINING: 'Training',
      MACHINES: 'Machines & Equipment',
      EVENTS: 'Events',
      SERVICES: 'Services',
    };
    return map[cat] ?? cat;
  }
}
