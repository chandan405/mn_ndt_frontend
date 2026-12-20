import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { AdminApiService, DashboardSummary } from '../../core/services/admin-api.service';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';

@Component({
  selector: 'malla-admin-dashboard-page',
  standalone: true,
  imports: [RouterLink, DatePipe, LoadingIndicatorComponent],
  templateUrl: './admin-dashboard.page.html',
})
export class AdminDashboardPage implements OnInit {
  private readonly adminApi = inject(AdminApiService);
  protected readonly authService = inject(AuthService);
  protected readonly loading = signal(true);
  protected readonly summary = signal<DashboardSummary | null>(null);

  ngOnInit(): void {
    this.adminApi.getDashboardSummary().subscribe({
      next: (res) => {
        this.summary.set(res.data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  protected maxMonthly(items: Array<{ count: number }>): number {
    return Math.max(1, ...items.map((i) => i.count));
  }

  protected maxService(items: Array<{ count: number }>): number {
    return Math.max(1, ...items.map((i) => i.count));
  }

  protected barWidth(count: number, max: number): number {
    return Math.min(100, Math.round((count / max) * 100));
  }
}
