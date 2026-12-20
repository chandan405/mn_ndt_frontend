import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { ToastService } from '../services/toast.service';

const ADMIN_FALLBACK_ROUTES: Array<{ route: string; permission: string }> = [
  { route: '/admin/dashboard', permission: 'dashboard.read' },
  { route: '/admin/enquiries', permission: 'enquiries.read' },
  { route: '/admin/training/courses', permission: 'training.read' },
  { route: '/admin/ndt-services', permission: 'ndt.read' },
  { route: '/admin/services', permission: 'services.read' },
  { route: '/admin/industries', permission: 'industries.read' },
  { route: '/admin/projects', permission: 'projects.manage' },
  { route: '/admin/clients', permission: 'clients.manage' },
  { route: '/admin/team', permission: 'team.manage' },
  { route: '/admin/company', permission: 'company.read' },
  { route: '/admin/cms', permission: 'cms.read' },
  { route: '/admin/media-library', permission: 'media.manage' },
  { route: '/admin/reports', permission: 'reports.read' },
  { route: '/admin/users', permission: 'users.manage' },
  { route: '/admin/roles-permissions', permission: 'roles.manage' },
  { route: '/admin/audit-logs', permission: 'audit_logs.read' },
  { route: '/admin/settings', permission: 'settings.manage' },
];

export const permissionGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);

  const required = (route.data['permissions'] as string[] | undefined) ?? [];
  if (required.length === 0 || authService.hasAnyPermission(required)) {
    return true;
  }

  const fallback = ADMIN_FALLBACK_ROUTES.find(
    (entry) => !required.includes(entry.permission) && authService.hasPermission(entry.permission),
  );
  if (fallback) {
    return router.createUrlTree([fallback.route]);
  }

  toast.error('Access Restricted', 'You do not have permission to view that section.');
  return router.createUrlTree(['/']);
};
