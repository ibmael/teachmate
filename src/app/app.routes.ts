import { Routes } from '@angular/router';

import { AppShellComponent } from './shared/components/app-shell/app-shell.component';

export const routes: Routes = [
  {
    path: '',
    component: AppShellComponent,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'students',
        loadComponent: () =>
          import('./features/students/students.component').then((m) => m.StudentsComponent),
      },
      {
        path: 'students/:studentId',
        loadComponent: () =>
          import('./features/students/components/student-details/student-details.component').then(
            (m) => m.StudentDetailsComponent,
          ),
      },
      {
        path: 'schedule',
        loadComponent: () =>
          import('./features/schedule/schedule.component').then((m) => m.ScheduleComponent),
      },
      {
        path: 'payments',
        loadComponent: () =>
          import('./features/payments/payments.component').then((m) => m.PaymentsComponent),
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./features/reports/reports.component').then((m) => m.ReportsComponent),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings.component').then((m) => m.SettingsComponent),
      },
      {
        path: 'question-bank',
        loadComponent: () =>
          import('./features/questions/questions.component').then((m) => m.QuestionsComponent),
      },
      {
        path: 'worksheets',
        loadComponent: () =>
          import('./features/worksheets/worksheets.component').then((m) => m.WorksheetsComponent),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
