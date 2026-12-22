import { Routes } from '@angular/router';

import { MockWorksheetRepository } from '../core/repositories/mock-worksheet.repository';
import { WorksheetRepository } from '../core/repositories/worksheet.repository';

/** Loaded on demand, so the question bank is not part of the first download. */
export const contentRoutes: Routes = [
  {
    path: '',
    providers: [{ provide: WorksheetRepository, useClass: MockWorksheetRepository }],
    children: [
      {
        path: 'worksheets',
        loadComponent: () =>
          import('./worksheets/worksheets.component').then((m) => m.WorksheetsComponent),
      },
      {
        path: 'question-bank',
        loadComponent: () =>
          import('./question-bank/question-bank.component').then((m) => m.QuestionBankComponent),
      },
    ],
  },
];
