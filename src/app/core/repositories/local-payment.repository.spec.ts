import { TestBed } from '@angular/core/testing';

import { PaymentRepository } from './payment.repository';
import { LocalPaymentRepository } from './local-payment.repository';
import { CURRENT_MONTH } from '../data/tutor-mock.data';
import { dueDateOf } from '../data/payments.util';

describe('LocalPaymentRepository', () => {
  let repo: PaymentRepository;

  const configure = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: PaymentRepository, useClass: LocalPaymentRepository }],
    });
    repo = TestBed.inject(PaymentRepository);
  };

  beforeEach(() => {
    localStorage.clear();
    configure();
  });

  it('seeds the sample months', () => {
    expect(repo.getAll().length).toBeGreaterThan(0);
    expect(repo.forMonth(CURRENT_MONTH).length).toBeGreaterThan(0);
  });

  it('records a full payment as paid with a method and a date', () => {
    const row = repo.forMonth(CURRENT_MONTH)[0]!;
    const saved = repo.upsert({ ...row, paid: row.amount, method: 'instapay', paidOnMs: Date.now() });
    expect(saved.status).toBe('paid');
    expect(repo.get(row.studentId, CURRENT_MONTH)?.paid).toBe(row.amount);
  });

  it('records a part payment as partial', () => {
    const row = repo.forMonth(CURRENT_MONTH)[0]!;
    const saved = repo.upsert({ ...row, paid: Math.round(row.amount / 2), method: 'vodafone' });
    expect(saved.status).toBe('partial');
  });

  it('does not create a second row for the same student and month', () => {
    const row = repo.forMonth(CURRENT_MONTH)[0]!;
    const before = repo.getAll().length;
    repo.upsert({ ...row, paid: 10 });
    repo.upsert({ ...row, paid: 20 });
    expect(repo.getAll().length).toBe(before);
    expect(repo.get(row.studentId, CURRENT_MONTH)?.paid).toBe(20);
  });

  it('keeps the payment after a reload', () => {
    const row = repo.forMonth(CURRENT_MONTH)[0]!;
    repo.upsert({ ...row, paid: row.amount, method: 'instapay', paidOnMs: Date.now() });
    configure();
    expect(repo.get(row.studentId, CURRENT_MONTH)?.status).toBe('paid');
  });

  it('marks an unpaid row past its due date as overdue', () => {
    const saved = repo.upsert({
      studentId: 'hamdan',
      month: '2019-01',
      lessons: 4,
      rate: 800,
      amount: 3200,
      paid: 0,
      dueMs: dueDateOf('2019-01'),
    });
    expect(saved.status).toBe('overdue');
  });

  it('restores the seed on reset', () => {
    const row = repo.forMonth(CURRENT_MONTH).find((p) => p.paid < p.amount);
    if (!row) throw new Error('expected an unpaid seed row in the current month');
    repo.upsert({ ...row, paid: row.amount });
    expect(repo.get(row.studentId, CURRENT_MONTH)?.paid).toBe(row.amount);
    repo.reset();
    expect(repo.get(row.studentId, CURRENT_MONTH)?.paid).toBe(row.paid);
  });
});
