import { buildMonthlyReport } from './reports.util';
import { CURRENT_MONTH, INITIAL_STUDENTS } from './tutor-mock.data';
import { dueDateOf } from './payments.util';
import type { Payment } from '../models/tutor.model';

const month = CURRENT_MONTH;

const payment = (studentId: string, amount: number, paid: number): Payment => ({
  studentId,
  month,
  lessons: 4,
  rate: 800,
  amount,
  paid,
  status: paid >= amount ? 'paid' : paid > 0 ? 'partial' : 'overdue',
  dueMs: dueDateOf(month),
});

describe('buildMonthlyReport', () => {
  const payments = [
    payment('hamdan', 3200, 3200),
    payment('maryam', 3200, 1600),
    payment('sultan', 2400, 0),
  ];
  const report = buildMonthlyReport(month, INITIAL_STUDENTS, payments, Date.now());

  it('adds up what was billed, collected and is still owed', () => {
    expect(report.billed).toBe(8800);
    expect(report.collected).toBe(4800);
    expect(report.outstanding).toBe(4000);
    expect(report.collectionRate).toBe(55);
  });

  it('counts the payment states', () => {
    expect(report.paidCount).toBe(1);
    expect(report.partialCount).toBe(1);
    expect(report.overdueCount).toBe(1);
    expect(report.pendingCount).toBe(0);
  });

  it('counts the month lessons and a completion rate', () => {
    expect(report.lessonsTotal).toBeGreaterThan(0);
    expect(report.lessonsDone + report.lessonsCanceled + report.lessonsUpcoming).toBe(
      report.lessonsTotal,
    );
    expect(report.completionRate).toBeGreaterThanOrEqual(0);
    expect(report.completionRate).toBeLessThanOrEqual(100);
  });

  it('gives one row per student, best collector first', () => {
    expect(report.perStudent).toHaveLength(INITIAL_STUDENTS.length);
    const collected = report.perStudent.map((r) => r.collected);
    expect([...collected].sort((a, b) => b - a)).toEqual(collected);
    const hamdan = report.perStudent.find((r) => r.studentId === 'hamdan');
    expect(hamdan?.outstanding).toBe(0);
  });

  it('breaks the lessons down by subject', () => {
    const total = report.perSubject.reduce((n, s) => n + s.lessons, 0);
    expect(total).toBe(report.lessonsTotal);
  });

  it('handles a month with no payments at all', () => {
    const empty = buildMonthlyReport('2019-01', INITIAL_STUDENTS, [], Date.now());
    expect(empty.billed).toBe(0);
    expect(empty.collectionRate).toBe(0);
    expect(empty.perStudent.every((r) => r.billed === 0)).toBe(true);
  });
});
