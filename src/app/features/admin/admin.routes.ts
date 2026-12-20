import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';
import { permissionGuard } from '../../core/guards/permission.guard';
import { AdminLayoutComponent } from '../../core/layout/admin-layout.component';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./admin-login.page').then((m) => m.AdminLoginPage),
  },
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        canActivate: [permissionGuard],
        data: { permissions: ['dashboard.read'] },
        loadComponent: () => import('./admin-dashboard.page').then((m) => m.AdminDashboardPage),
      },
      {
        path: 'enquiries',
        canActivate: [permissionGuard],
        data: { permissions: ['enquiries.read'] },
        loadComponent: () => import('./admin-enquiries.page').then((m) => m.AdminEnquiriesPage),
      },
      {
        path: 'company',
        canActivate: [permissionGuard],
        data: { mode: 'company', permissions: ['company.read'] },
        loadComponent: () =>
          import('./admin-cms-company.page').then((m) => m.AdminCompanyCmsPage),
      },
      {
        path: 'cms',
        canActivate: [permissionGuard],
        data: { mode: 'cms', permissions: ['cms.read'] },
        loadComponent: () =>
          import('./admin-cms-company.page').then((m) => m.AdminCompanyCmsPage),
      },
      {
        path: 'ndt-services',
        canActivate: [permissionGuard],
        data: { section: 'ndt', permissions: ['ndt.read'] },
        loadComponent: () => import('./admin-catalog.page').then((m) => m.AdminCatalogPage),
      },
      {
        path: 'services',
        canActivate: [permissionGuard],
        data: { section: 'services', permissions: ['services.read'] },
        loadComponent: () => import('./admin-catalog.page').then((m) => m.AdminCatalogPage),
      },
      {
        path: 'industries',
        canActivate: [permissionGuard],
        data: { section: 'industries', permissions: ['industries.read'] },
        loadComponent: () => import('./admin-catalog.page').then((m) => m.AdminCatalogPage),
      },
      {
        path: 'projects',
        canActivate: [permissionGuard],
        data: { section: 'projects', permissions: ['projects.manage'] },
        loadComponent: () => import('./admin-catalog.page').then((m) => m.AdminCatalogPage),
      },
      {
        path: 'clients',
        canActivate: [permissionGuard],
        data: { section: 'clients', permissions: ['clients.manage'] },
        loadComponent: () => import('./admin-catalog.page').then((m) => m.AdminCatalogPage),
      },
      {
        path: 'team',
        canActivate: [permissionGuard],
        data: { section: 'team', permissions: ['team.manage'] },
        loadComponent: () => import('./admin-catalog.page').then((m) => m.AdminCatalogPage),
      },
      {
        path: 'training/courses',
        canActivate: [permissionGuard],
        data: { tab: 'courses', permissions: ['training.read'] },
        loadComponent: () => import('./admin-training.page').then((m) => m.AdminTrainingPage),
      },
      {
        path: 'training/batches',
        canActivate: [permissionGuard],
        data: { tab: 'batches', permissions: ['training.read'] },
        loadComponent: () => import('./admin-training.page').then((m) => m.AdminTrainingPage),
      },
      {
        path: 'training/registrations',
        canActivate: [permissionGuard],
        data: { tab: 'registrations', permissions: ['training.read'] },
        loadComponent: () => import('./admin-training.page').then((m) => m.AdminTrainingPage),
      },
      {
        path: 'media-library',
        canActivate: [permissionGuard],
        data: { section: 'media', permissions: ['media.manage'] },
        loadComponent: () => import('./admin-operations.page').then((m) => m.AdminOperationsPage),
      },
      {
        path: 'gallery',
        canActivate: [permissionGuard],
        data: { permissions: ['media.manage'] },
        loadComponent: () => import('./admin-gallery.page').then((m) => m.AdminGalleryPage),
      },
      {
        path: 'reports',
        canActivate: [permissionGuard],
        data: { section: 'reports', permissions: ['reports.read'] },
        loadComponent: () => import('./admin-operations.page').then((m) => m.AdminOperationsPage),
      },
      {
        path: 'users',
        canActivate: [permissionGuard],
        data: { section: 'users', permissions: ['users.manage'] },
        loadComponent: () => import('./admin-operations.page').then((m) => m.AdminOperationsPage),
      },
      {
        path: 'roles-permissions',
        canActivate: [permissionGuard],
        data: { section: 'roles', permissions: ['roles.manage'] },
        loadComponent: () => import('./admin-operations.page').then((m) => m.AdminOperationsPage),
      },
      {
        path: 'audit-logs',
        canActivate: [permissionGuard],
        data: { section: 'audit', permissions: ['audit_logs.read'] },
        loadComponent: () => import('./admin-operations.page').then((m) => m.AdminOperationsPage),
      },
      {
        path: 'settings',
        canActivate: [permissionGuard],
        data: { section: 'settings', permissions: ['settings.manage'] },
        loadComponent: () => import('./admin-operations.page').then((m) => m.AdminOperationsPage),
      },
    ],
  },
];
