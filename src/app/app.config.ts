import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { LessonRepository } from './core/repositories/lesson.repository';
import { LocalLessonRepository } from './core/repositories/local-lesson.repository';
import { LocalPaymentRepository } from './core/repositories/local-payment.repository';
import { LocalRecordsRepository } from './core/repositories/local-records.repository';
import { RecordsRepository } from './core/repositories/records.repository';
import { LocalQuestionRepository } from './core/repositories/local-question.repository';
import { LocalSettingsRepository } from './core/repositories/local-settings.repository';
import { LocalStudentRepository } from './core/repositories/local-student.repository';
import { PaymentRepository } from './core/repositories/payment.repository';
import { QuestionRepository } from './core/repositories/question.repository';
import { SettingsRepository } from './core/repositories/settings.repository';
import { StudentRepository } from './core/repositories/student.repository';

/**
 * Every store is local to the device: students, lessons, payments, questions and
 * settings are seeded from the sample data on a first run and written back on
 * every change. Swapping one of these providers for an HTTP implementation is
 * the whole of a move to a backend.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    { provide: StudentRepository, useClass: LocalStudentRepository },
    { provide: LessonRepository, useClass: LocalLessonRepository },
    { provide: PaymentRepository, useClass: LocalPaymentRepository },
    { provide: RecordsRepository, useClass: LocalRecordsRepository },
    { provide: QuestionRepository, useClass: LocalQuestionRepository },
    { provide: SettingsRepository, useClass: LocalSettingsRepository },
  ],
};
