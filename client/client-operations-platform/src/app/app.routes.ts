import { Routes } from '@angular/router';
import { demoAccountIds } from './demo-data/accounts';

const loadLanding = () =>
  import('./features/authenticated-landing/authenticated-landing').then(
    (m) => m.AuthenticatedLanding
  );

export const routes: Routes = [
  {
    path: 'demo/coordinator',
    title: 'Dashboard — Flonomics',
    data: { accountId: demoAccountIds.coordinator },
    loadComponent: loadLanding,
  },
  {
    path: 'demo/client',
    title: 'My requests — Flonomics',
    data: { accountId: demoAccountIds.client },
    loadComponent: loadLanding,
  },
  {
    path: 'demo/technician',
    title: 'My visits — Flonomics',
    data: { accountId: demoAccountIds.technician },
    loadComponent: loadLanding,
  },
  { path: '', pathMatch: 'full', redirectTo: 'sign-in' },
  {
    path: 'sign-in',
    title: 'Sign in — Flownomics',
    loadComponent: () => import('./features/signin/signin').then((m) => m.Signin),
  },
];
