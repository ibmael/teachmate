import { TestBed } from '@angular/core/testing';

import { PaymentsComponent } from './payments.component';
import { CURRENT_MONTH } from '../../core/data/tutor-mock.data';
import { shiftMonthKey } from '../../core/data/payments.util';
import { LessonRepository } from '../../core/repositories/lesson.repository';
import { LocalLessonRepository } from '../../core/repositories/local-lesson.repository';
import { LocalPaymentRepository } from '../../core/repositories/local-payment.repository';
import { LocalSettingsRepository } from '../../core/repositories/local-settings.repository';
import { LocalStudentRepository } from '../../core/repositories/local-student.repository';
import { PaymentRepository } from '../../core/repositories/payment.repository';
import { SettingsRepository } from '../../core/repositories/settings.repository';
import { StudentRepository } from '../../core/repositories/student.repository';

interface PaymentsInternals {
  month: () => string;
  rows: () => { studentId: string; month: string; amount: number; paid: number; status: string }[];
  filtered: () => { studentId: string }[];
  setFilter: (value: string) => void;
  shiftMonth: (delta: number) => void;
  openDialog: (row: unknown) => void;
  onSaved: (event: { amount: number; method: 'cash'; paidOnMs: number }) => void;
}

describe('PaymentsComponent', () => {
  let component: PaymentsInternals;
  let payments: PaymentRepository;

  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        { provide: StudentRepository, useClass: LocalStudentRepository },
        { provide: LessonRepository, useClass: LocalLessonRepository },
        { provide: PaymentRepository, useClass: LocalPaymentRepository },
        { provide: SettingsRepository, useClass: LocalSettingsRepository },
      ],
    });
    const fixture = TestBed.createComponent(PaymentsComponent);
    component = fixture.componentInstance as unknown as PaymentsInternals;
    payments = TestBed.inject(PaymentRepository);
    fixture.detectChanges();
  });

  it('opens on the current month with one row per student', () => {
    expect(component.month()).toBe(CURRENT_MONTH);
    expect(component.rows().length).toBeGreaterThan(0);
    expect(component.rows().every((r) => r.month === CURRENT_MONTH)).toBe(true);
  });

  it('records a payment and settles the row', () => {
    const row = component.rows().find((r) => r.status !== 'paid');
    if (!row) throw new Error('expected an unsettled row');
    component.openDialog(row);
    component.onSaved({ amount: row.amount - row.paid, method: 'cash', paidOnMs: Date.now() });

    const saved = payments.get(row.studentId, row.month);
    expect(saved?.paid).toBe(row.amount);
    expect(saved?.status).toBe('paid');
    expect(saved?.method).toBe('cash');
  });

  it('filters the list by status', () => {
    const all = component.rows().length;
    component.setFilter('paid');
    const paid = component.filtered().length;
    expect(paid).toBeLessThanOrEqual(all);
    expect(paid).toBe(component.rows().filter((r) => r.status === 'paid').length);
  });

  it('moves to another month and back', () => {
    component.shiftMonth(-1);
    expect(component.month()).toBe(shiftMonthKey(CURRENT_MONTH, -1));
    component.shiftMonth(1);
    expect(component.month()).toBe(CURRENT_MONTH);
  });
});
