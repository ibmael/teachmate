import type { Payment, PaymentStatus, Settings, Student } from '../models/tutor.model';
import { lessonRate } from './tutor-mock.data';
import { uaeTime } from '../utils/format.util';

const DAY = 86_400_000;

/** A month key (`YYYY-MM`) turned into the UAE timestamp it starts at. */
export function monthStart(month: string): number {
  const [y, m] = month.split('-').map(Number);
  return uaeTime(y ?? 0, (m ?? 1) - 1, 1, 0);
}

/** First day of the month after `month`. */
export function nextMonthStart(month: string): number {
  const [y, m] = month.split('-').map(Number);
  return uaeTime(y ?? 0, m ?? 1, 1, 0);
}

/** The 25th of the month at noon, UAE time: when a month's fees are due. */
export function dueDateOf(month: string): number {
  const [y, m] = month.split('-').map(Number);
  return uaeTime(y ?? 0, (m ?? 1) - 1, 25, 12);
}

export function paymentStatusOf(
  paid: number,
  amount: number,
  dueMs: number,
  nowMs: number,
): PaymentStatus {
  if (amount > 0 && paid >= amount) return 'paid';
  if (paid > 0) return 'partial';
  return dueMs < nowMs ? 'overdue' : 'pending';
}

/** Four weekly slots a month is the billing assumption the sample data uses. */
export function lessonsForMonth(student: Pick<Student, 'slots'>): number {
  return student.slots.length * 4;
}

/** A month row derived from the student's own rate and slots, before anything is recorded. */
export function derivedPayment(
  student: Student,
  month: string,
  settings: Settings,
  nowMs: number = Date.now(),
): Payment {
  const rate = lessonRate(student, settings);
  const lessons = lessonsForMonth(student);
  const amount = lessons * rate;
  const dueMs = dueDateOf(month);
  return {
    studentId: student.id,
    month,
    lessons,
    rate,
    amount,
    paid: 0,
    status: paymentStatusOf(0, amount, dueMs, nowMs),
    dueMs,
  };
}

/**
 * What a month looks like for the whole roll: a stored row where one exists,
 * otherwise the row the student's own rate implies. New students therefore show
 * up in the month without anyone having to seed them.
 */
export function monthPayments(
  students: readonly Student[],
  stored: readonly Payment[],
  month: string,
  settings: Settings,
  nowMs: number = Date.now(),
): Payment[] {
  const storedForMonth = new Map(
    stored.filter((p) => p.month === month).map((p) => [p.studentId, p]),
  );
  return students
    .map((student) => storedForMonth.get(student.id) ?? derivedPayment(student, month, settings, nowMs))
    .sort((a, b) => b.amount - b.paid - (a.amount - a.paid));
}

/** The balance still owed on a row. */
export const balanceOf = (p: Payment): number => Math.max(0, p.amount - p.paid);

/** Months the app can show, newest first: the current one and the stored ones. */
export function availableMonths(stored: readonly Payment[], currentMonth: string): string[] {
  return [...new Set([currentMonth, ...stored.map((p) => p.month)])].sort((a, b) => b.localeCompare(a));
}

/** The month key `delta` months away from `month`, used by the month pickers. */
export function shiftMonthKey(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number);
  const total = (y ?? 0) * 12 + ((m ?? 1) - 1) + delta;
  return `${Math.floor(total / 12)}-${String((((total % 12) + 12) % 12) + 1).padStart(2, '0')}`;
}

export const DAY_MS = DAY;
