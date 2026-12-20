import { Routes } from '@angular/router';
import { AboutPage } from './about.page';

export const ABOUT_ROUTES: Routes = [
  { path: '', redirectTo: 'company-profile', pathMatch: 'full' },
  { path: 'company-profile', component: AboutPage, data: { section: 'company-profile' } },
  { path: 'vision-mission', component: AboutPage, data: { section: 'vision-mission' } },
  { path: 'leadership', component: AboutPage, data: { section: 'leadership' } },
  { path: 'our-team', component: AboutPage, data: { section: 'our-team' } },
  { path: 'quality-policy', component: AboutPage, data: { section: 'quality-policy' } },
  { path: 'safety-commitment', component: AboutPage, data: { section: 'safety-commitment' } },
];
