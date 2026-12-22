import { lessonsBetween } from './tutor-mock.data';
import { monthStart, nextMonthStart } from './payments.util';
import type { Lesson, Payment, Student, SubjectId } from '../models/tutor.model';

export interface StudentReportRow {
  studentId: string;
  billed: number;
  collected: number;
  outstanding: number;
  lessonsDone: number;
  lessonsTotal: number;
}

export interface SubjectReportRow {
  subject: SubjectId;
  lessons: number;
}

export interface MonthlyReport {
  month: string;
  billed: number;
  collected: number;
  outstanding: number;
  collectionRate: number;
  paidCount: number;
  partialCount: number;
  overdueCount: number;
  pendingCount: number;
  lessonsTotal: number;
  lessonsDone: number;
  lessonsCanceled: number;
  lessonsUpcoming: number;
  completionRate: number;
  perStudent: StudentReportRow[];
  perSubject: SubjectReportRow[];
}

/**
 * Everything a monthly report needs, computed from the same two sources the
 * screens use: the lesson schedule and the payment rows for that month.
 */
export function buildMonthlyReport(
  month: string,
  students: readonly Student[],
  payments: readonly Payment[],
  nowMs: number = Date.now(),
  /** The month's lessons with the tutor's own changes; generated from the slots when left out. */
  lessons: readonly Lesson[] = lessonsBetween(monthStart(month), nextMonthStart(month), students, nowMs),
): MonthlyReport {
  const rows = payments.filter((p) => p.month === month);

  const billed = rows.reduce((n, p) => n + p.amount, 0);
  const collected = rows.reduce((n, p) => n + p.paid, 0);
  const outstanding = Math.max(0, billed - collected);

  const perStudent: StudentReportRow[] = students
    .map((student) => {
      const own = rows.filter((p) => p.studentId === student.id);
      const ownLessons = lessons.filter((l) => l.studentId === student.id);
      return {
        studentId: student.id,
        billed: own.reduce((n, p) => n + p.amount, 0),
        collected: own.reduce((n, p) => n + p.paid, 0),
        outstanding: own.reduce((n, p) => n + Math.max(0, p.amount - p.paid), 0),
        lessonsDone: ownLessons.filter((l) => l.status === 'done').length,
        lessonsTotal: ownLessons.length,
      };
    })
    .sort((a, b) => b.collected - a.collected || b.lessonsDone - a.lessonsDone);

  const subjects = new Map<SubjectId, number>();
  for (const lesson of lessons) {
    subjects.set(lesson.subject, (subjects.get(lesson.subject) ?? 0) + 1);
  }

  const lessonsDone = lessons.filter((l) => l.status === 'done').length;
  const lessonsCanceled = lessons.filter((l) => l.status === 'canceled').length;

  return {
    month,
    billed,
    collected,
    outstanding,
    collectionRate: billed > 0 ? Math.round((collected / billed) * 100) : 0,
    paidCount: rows.filter((p) => p.status === 'paid').length,
    partialCount: rows.filter((p) => p.status === 'partial').length,
    overdueCount: rows.filter((p) => p.status === 'overdue').length,
    pendingCount: rows.filter((p) => p.status === 'pending').length,
    lessonsTotal: lessons.length,
    lessonsDone,
    lessonsCanceled,
    lessonsUpcoming: lessons.filter((l) => l.status === 'upcoming' || l.status === 'live').length,
    completionRate:
      lessonsDone + lessonsCanceled > 0
        ? Math.round((lessonsDone / (lessonsDone + lessonsCanceled)) * 100)
        : 0,
    perStudent,
    perSubject: [...subjects.entries()]
      .map(([subject, count]) => ({ subject, lessons: count }))
      .sort((a, b) => b.lessons - a.lessons),
  };
}
