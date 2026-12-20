import { Routes } from '@angular/router';
import { PublicLayoutComponent } from './core/layout/public-layout.component';

export const routes: Routes = [
  {
    path: 'admin',
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage),
      },
      {
        path: 'about',
        loadChildren: () => import('./features/about/about.routes').then((m) => m.ABOUT_ROUTES),
      },
      {
        path: 'services',
        loadChildren: () =>
          import('./features/services/services.routes').then((m) => m.SERVICES_ROUTES),
      },
      {
        path: 'ndt-services/:slug',
        loadComponent: () =>
          import('./features/ndt/ndt-detail.page').then((m) => m.NdtDetailPage),
      },
      {
        path: 'industries',
        loadComponent: () =>
          import('./features/industries/industries-list.page').then((m) => m.IndustriesListPage),
      },
      {
        path: 'industries/:slug',
        loadComponent: () =>
          import('./features/industries/industry-detail.page').then((m) => m.IndustryDetailPage),
      },
      {
        path: 'training',
        loadChildren: () =>
          import('./features/training/training.routes').then((m) => m.TRAINING_ROUTES),
      },
      {
        path: 'projects',
        loadComponent: () =>
          import('./features/projects/projects-list.page').then((m) => m.ProjectsListPage),
      },
      {
        path: 'gallery',
        loadComponent: () =>
          import('./features/gallery/gallery.page').then((m) => m.GalleryPage),
      },
      {
        path: 'projects/:slug',
        loadComponent: () =>
          import('./features/projects/project-detail.page').then((m) => m.ProjectDetailPage),
      },
      {
        path: 'clients',
        loadComponent: () => import('./features/clients/clients.page').then((m) => m.ClientsPage),
      },
      {
        path: 'contact',
        loadComponent: () => import('./features/contact/contact.page').then((m) => m.ContactPage),
      },
      {
        path: 'request-quote',
        loadComponent: () =>
          import('./features/contact/request-quote.page').then((m) => m.RequestQuotePage),
      },
      {
        path: 'privacy-policy',
        data: { mode: 'privacy' },
        loadComponent: () => import('./features/contact/legal.page').then((m) => m.LegalPage),
      },
      {
        path: 'terms-and-conditions',
        data: { mode: 'terms' },
        loadComponent: () => import('./features/contact/legal.page').then((m) => m.LegalPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
