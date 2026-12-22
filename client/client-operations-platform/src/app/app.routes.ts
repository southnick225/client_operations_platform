import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'sign-in' },
  {
    path: 'sign-in',
    title: 'Sign in — Flownomics',
    loadComponent: () => import('./features/signin/signin').then((m) => m.Signin),
  },
];
