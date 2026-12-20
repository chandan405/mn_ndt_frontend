import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { SeoService } from '../services/seo.service';

interface AdminNavLink {
  label: string;
  route: string;
  permission?: string;
}

const ADMIN_NAV_LINKS: AdminNavLink[] = [
  { label: 'Dashboard', route: '/admin/dashboard', permission: 'dashboard.read' },
  { label: 'Enquiry CRM', route: '/admin/enquiries', permission: 'enquiries.read' },
  { label: 'Training Courses', route: '/admin/training/courses', permission: 'training.read' },
  { label: 'Training Batches', route: '/admin/training/batches', permission: 'training.read' },
  {
    label: 'Training Registrations',
    route: '/admin/training/registrations',
    permission: 'training.read',
  },
  { label: 'NDT Services', route: '/admin/ndt-services', permission: 'ndt.read' },
  { label: 'Services & TPI', route: '/admin/services', permission: 'services.read' },
  { label: 'Industries', route: '/admin/industries', permission: 'industries.read' },
  { label: 'Projects', route: '/admin/projects', permission: 'projects.manage' },
  { label: 'Clients', route: '/admin/clients', permission: 'clients.manage' },
  { label: 'Team', route: '/admin/team', permission: 'team.manage' },
  { label: 'Company Profile', route: '/admin/company', permission: 'company.read' },
  { label: 'CMS & SEO', route: '/admin/cms', permission: 'cms.read' },
  { label: 'Gallery', route: '/admin/gallery', permission: 'media.manage' },
  { label: 'Media Library', route: '/admin/media-library', permission: 'media.manage' },
  { label: 'Reports', route: '/admin/reports', permission: 'reports.read' },
  { label: 'Users', route: '/admin/users', permission: 'users.manage' },
  { label: 'Roles & Permissions', route: '/admin/roles-permissions', permission: 'roles.manage' },
  { label: 'Audit Logs', route: '/admin/audit-logs', permission: 'audit_logs.read' },
  { label: 'Settings', route: '/admin/settings', permission: 'settings.manage' },
];

@Component({
  selector: 'malla-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.component.html',
})
export class AdminLayoutComponent implements OnInit {
  protected readonly authService = inject(AuthService);
  private readonly seoService = inject(SeoService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly sidebarOpen = signal(false);

  ngOnInit(): void {
    this.seoService.update({
      title: 'Admin Console | Malla NDT Pvt. Ltd.',
      description: 'Internal Malla NDT administration platform.',
      noIndex: true,
    });
    if (this.authService.isAuthenticated()) {
      this.authService.syncProfile().subscribe({ error: () => undefined });
    }
    this.router.events
      .pipe(
        filter((ev): ev is NavigationEnd => ev instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        if (this.authService.isAuthenticated()) {
          this.authService.syncProfile().subscribe({ error: () => undefined });
        }
      });
  }

  protected visibleLinks(): AdminNavLink[] {
    return ADMIN_NAV_LINKS.filter(
      (link) => !link.permission || this.authService.hasPermission(link.permission),
    );
  }

  protected onLogout(): void {
    this.authService.logout().subscribe();
  }
}
