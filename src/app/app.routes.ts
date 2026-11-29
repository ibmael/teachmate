import { Routes } from '@angular/router';

import { AppShellComponent } from './shared/components/app-shell/app-shell.component';

export const routes: Routes = [
  {
    path: '',
    component: AppShellComponent,
    // Feature routes will be lazy-loaded here feature-by-feature:
    // dashboard (''), students, schedule, worksheets, question-bank, payments, reports, settings
    children: [],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
