import { Routes } from '@angular/router';
import { ConsultancyTpiPage } from './consultancy-tpi.page';
import { ServiceCategoryPage } from './service-category.page';

export const SERVICES_ROUTES: Routes = [
  { path: '', redirectTo: 'conventional-ndt', pathMatch: 'full' },
  {
    path: 'conventional-ndt',
    component: ServiceCategoryPage,
    data: { category: 'CONVENTIONAL_NDT' },
  },
  {
    path: 'advanced-ndt',
    component: ServiceCategoryPage,
    data: { category: 'ADVANCED_NDT' },
  },
  {
    path: 'civil-ndt',
    component: ServiceCategoryPage,
    data: { category: 'CIVIL_NDT' },
  },
  {
    path: 'condition-monitoring',
    component: ServiceCategoryPage,
    data: { category: 'CONDITION_MONITORING' },
  },
  {
    path: 'consultancy',
    component: ConsultancyTpiPage,
    data: { category: 'CONSULTANCY' },
  },
  {
    path: 'third-party-inspection',
    component: ConsultancyTpiPage,
    data: { category: 'THIRD_PARTY_INSPECTION' },
  },
];
