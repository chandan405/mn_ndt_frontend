import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../core/services/admin-api.service';
import { ToastService } from '../../core/services/toast.service';
import { resolveMediaUrl } from '../../core/utils/media-url.util';
import { DataTableComponent } from '../../shared/components/data-table.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { ModalComponent } from '../../shared/components/modal.component';
import { GalleryCategory, GalleryItem } from '../../shared/models/domain.models';

@Component({
  selector: 'malla-admin-gallery-page',
  standalone: true,
  imports: [FormsModule, DataTableComponent, ModalComponent, LoadingIndicatorComponent],
  templateUrl: './admin-gallery.page.html',
})
export class AdminGalleryPage implements OnInit {
  private readonly adminApi = inject(AdminApiService);
  private readonly toast = inject(ToastService);

  protected readonly loading = signal(true);
  protected readonly uploading = signal(false);
  protected readonly items = signal<GalleryItem[]>([]);
  protected readonly modalOpen = signal(false);

  protected form: {
    title: string;
    category: GalleryCategory;
    imageUrl: string;
    location: string;
    description: string;
  } = {
    title: '',
    category: 'TRAINING',
    imageUrl: '',
    location: '',
    description: '',
  };

  ngOnInit(): void {
    this.loadItems();
  }

  protected loadItems(): void {
    this.loading.set(true);
    this.adminApi.getGallery().subscribe({
      next: (res) => {
        this.items.set(res.data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  protected resolveUrl(url: string): string {
    return resolveMediaUrl(url);
  }

  protected onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.uploading.set(true);
    this.adminApi.uploadMediaDirect(file, 'PROJECT', this.form.title || file.name).subscribe({
      next: (res) => {
        this.form.imageUrl = res.data.url;
        this.uploading.set(false);
        this.toast.success('Image Uploaded', file.name);
      },
      error: () => {
        this.uploading.set(false);
        this.toast.error('Upload Failed', 'Ensure image is JPG/PNG/WebP under 10MB.');
      },
    });
  }

  protected saveItem(): void {
    if (!this.form.title || !this.form.imageUrl) {
      this.toast.error('Missing Fields', 'Title and Image are required.');
      return;
    }
    this.adminApi.createGalleryItem({ ...this.form, isPublished: true }).subscribe({
      next: () => {
        this.modalOpen.set(false);
        this.form = {
          title: '',
          category: 'TRAINING',
          imageUrl: '',
          location: '',
          description: '',
        };
        this.toast.success('Gallery Updated', 'New photo added.');
        this.loadItems();
      },
    });
  }

  protected togglePublish(item: GalleryItem): void {
    this.adminApi
      .updateGalleryItem(item._id, { isPublished: !item.isPublished })
      .subscribe(() => {
        this.toast.success('Updated', item.title);
        this.loadItems();
      });
  }

  protected removeItem(item: GalleryItem): void {
    this.adminApi.deleteGalleryItem(item._id).subscribe(() => {
      this.toast.success('Deleted', item.title);
      this.loadItems();
    });
  }
}
