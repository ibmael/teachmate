import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { MockStudentRepository } from './core/repositories/mock-student.repository';
import { StudentRepository } from './core/repositories/student.repository';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    { provide: StudentRepository, useClass: MockStudentRepository },
  ],
};
