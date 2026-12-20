import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { AdminApiService } from '../../core/services/admin-api.service';
import { ToastService } from '../../core/services/toast.service';
import { DataTableComponent } from '../../shared/components/data-table.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { ModalComponent } from '../../shared/components/modal.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { SearchComponent } from '../../shared/components/search.component';
import { EnquiryItem } from '../../shared/models/domain.models';

const ENQUIRY_STATUSES = [
  'NEW',
  'ASSIGNED',
  'IN_PROGRESS',
  'AWAITING_CUSTOMER',
  'QUOTED',
  'WON',
  'LOST',
  'CLOSED',
];

@Component({
  selector: 'malla-admin-enquiries-page',
  standalone: true,
  imports: [
    DatePipe,
    FormsModule,
    DataTableComponent,
    PaginationComponent,
    SearchComponent,
    ModalComponent,
    LoadingIndicatorComponent,
  ],
  templateUrl: './admin-enquiries.page.html',
})
export class AdminEnquiriesPage implements OnInit {
  private readonly adminApi = inject(AdminApiService);
  private readonly toast = inject(ToastService);
  protected readonly authService = inject(AuthService);

  protected readonly statuses = ENQUIRY_STATUSES;
  protected readonly columns = [
    { key: 'number', label: 'Enquiry #' },
    { key: 'customer', label: 'Customer' },
    { key: 'services', label: 'Services' },
    { key: 'status', label: 'Status' },
    { key: 'date', label: 'Created' },
    { key: 'action', label: 'Action' },
  ];

  protected readonly loading = signal(true);
  protected readonly enquiries = signal<EnquiryItem[]>([]);
  protected readonly page = signal(1);
  protected readonly totalPages = signal(1);
  protected readonly total = signal(0);
  protected readonly search = signal('');
  protected readonly statusFilter = signal('');
  protected readonly selectedEnquiry = signal<EnquiryItem | null>(null);

  protected editStatus = 'NEW';
  protected editFollowUpDate = '';
  protected editNotes = '';

  ngOnInit(): void {
    this.loadEnquiries();
  }

  protected loadEnquiries(): void {
    this.loading.set(true);
    this.adminApi
      .getEnquiries({
        page: this.page(),
        limit: 15,
        status: this.statusFilter() || undefined,
        search: this.search() || undefined,
      })
      .subscribe({
        next: (res) => {
          this.enquiries.set(res.data);
          this.totalPages.set(res.meta?.totalPages ?? 1);
          this.total.set(res.meta?.total ?? res.data.length);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  protected onSearch(term: string): void {
    this.search.set(term);
    this.page.set(1);
    this.loadEnquiries();
  }

  protected onStatusFilter(status: string): void {
    this.statusFilter.set(status);
    this.page.set(1);
    this.loadEnquiries();
  }

  protected onPageChange(nextPage: number): void {
    this.page.set(nextPage);
    this.loadEnquiries();
  }

  protected openDetail(id: string): void {
    this.adminApi.getEnquiryById(id).subscribe((res) => {
      this.selectedEnquiry.set(res.data);
      this.editStatus = res.data.status;
      this.editFollowUpDate = res.data.followUpDate
        ? res.data.followUpDate.slice(0, 10)
        : '';
      this.editNotes = '';
    });
  }

  protected saveStatus(): void {
    const current = this.selectedEnquiry();
    if (!current) return;
    this.adminApi
      .updateEnquiryStatus(current._id, {
        status: this.editStatus,
        followUpDate: this.editFollowUpDate || undefined,
        notes: this.editNotes || undefined,
      })
      .subscribe({
        next: (res) => {
          this.selectedEnquiry.set(res.data);
          this.toast.success('Enquiry Updated', `${current.enquiryNumber} -> ${this.editStatus}`);
          this.loadEnquiries();
        },
      });
  }
}
