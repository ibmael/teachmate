import {
  availableMonths,
  balanceOf,
  derivedPayment,
  dueDateOf,
  monthPayments,
  monthStart,
  nextMonthStart,
  paymentStatusOf,
} from './payments.util';
import { CURRENT_MONTH, DEFAULT_SETTINGS, INITIAL_STUDENTS } from './tutor-mock.data';
import { dayKey, monthKeyOf, uaeTime } from '../utils/format.util';
import type { Payment } from '../models/tutor.model';

const DAY = 86_400_000;

describe('paymentStatusOf', () => {
  const due = uaeTime(2026, 0, 25, 12);
  const before = due - DAY;
  const after = due + DAY;

  it('is paid when the amount is covered', () => {
    expect(paymentStatusOf(1000, 1000, due, after)).toBe('paid');
    expect(paymentStatusOf(1200, 1000, due, after)).toBe('paid');
  });

  it('is partial when something was paid but not everything', () => {
    expect(paymentStatusOf(500, 1000, due, after)).toBe('partial');
  });

  it('is overdue when nothing is paid and the due date passed', () => {
    expect(paymentStatusOf(0, 1000, due, after)).toBe('overdue');
  });

  it('is pending before the due date', () => {
    expect(paymentStatusOf(0, 1000, due, before)).toBe('pending');
  });
});

describe('month boundaries', () => {
  it('starts and ends on the right UAE day', () => {
    expect(dayKey(monthStart('2026-02'))).toBe('2026-02-01');
    expect(dayKey(nextMonthStart('2026-02'))).toBe('2026-03-01');
    expect(dayKey(nextMonthStart('2026-12'))).toBe('2027-01-01');
  });

  it('puts the due date on the 25th', () => {
    expect(dayKey(dueDateOf('2026-07'))).toBe('2026-07-25');
  });
});

describe('derivedPayment', () => {
  const student = INITIAL_STUDENTS[0]!;

  it('bills four weeks of the student weekly slots at their rate', () => {
    const payment = derivedPayment(student, CURRENT_MONTH, DEFAULT_SETTINGS, Date.now());
    expect(payment.lessons).toBe(student.slots.length * 4);
    expect(payment.rate).toBe(student.rate);
    expect(payment.amount).toBe(student.slots.length * 4 * student.rate);
    expect(payment.paid).toBe(0);
  });

  it('respects a per-student rate set in settings', () => {
    const payment = derivedPayment(
      student,
      CURRENT_MONTH,
      { ...DEFAULT_SETTINGS, rates: { [student.id]: 1000 } },
      Date.now(),
    );
    expect(payment.rate).toBe(1000);
    expect(payment.amount).toBe(student.slots.length * 4 * 1000);
  });

  it('is overdue once its due date has passed with nothing paid', () => {
    const past = uaeTime(2020, 0, 1, 12);
    expect(derivedPayment(student, '2019-12', DEFAULT_SETTINGS, past).status).toBe('overdue');
  });
});

describe('monthPayments', () => {
  const month = CURRENT_MONTH;
  const stored: Payment[] = [
    {
      studentId: 'hamdan',
      month,
      lessons: 4,
      rate: 800,
      amount: 3200,
      paid: 3200,
      status: 'paid',
      dueMs: dueDateOf(month),
      paidOnMs: Date.now(),
      method: 'instapay',
    },
  ];

  it('prefers a stored row over the derived one', () => {
    const rows = monthPayments(INITIAL_STUDENTS, stored, month, DEFAULT_SETTINGS, Date.now());
    const hamdan = rows.find((r) => r.studentId === 'hamdan');
    expect(hamdan?.paid).toBe(3200);
    expect(hamdan?.status).toBe('paid');
  });

  it('derives a row for every student without one', () => {
    const rows = monthPayments(INITIAL_STUDENTS, stored, month, DEFAULT_SETTINGS, Date.now());
    expect(rows).toHaveLength(INITIAL_STUDENTS.length);
    expect(rows.filter((r) => r.paid === 0).length).toBe(INITIAL_STUDENTS.length - 1);
  });

  it('sorts by the balance still owed, largest first', () => {
    const rows = monthPayments(INITIAL_STUDENTS, stored, month, DEFAULT_SETTINGS, Date.now());
    const balances = rows.map(balanceOf);
    expect([...balances].sort((a, b) => b - a)).toEqual(balances);
  });

  it('shows a student added later without seeding anything', () => {
    const extra = { ...INITIAL_STUDENTS[0]!, id: 'new-student' };
    const rows = monthPayments([extra], [], month, DEFAULT_SETTINGS, Date.now());
    expect(rows).toHaveLength(1);
    expect(rows[0]?.amount).toBeGreaterThan(0);
  });
});

describe('availableMonths', () => {
  it('always includes the current month, newest first', () => {
    const months = availableMonths(
      [{ month: '2026-01' }, { month: '2026-03' }] as Payment[],
      '2026-05',
    );
    expect(months).toEqual(['2026-05', '2026-03', '2026-01']);
  });

  it('never repeats a month', () => {
    const months = availableMonths([{ month: '2026-05' }] as Payment[], '2026-05');
    expect(months).toEqual(['2026-05']);
    expect(monthKeyOf(Date.now())).toBe(CURRENT_MONTH);
  });
});
