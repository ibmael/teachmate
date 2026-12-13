import {
  CURRENT_MONTH,
  DEFAULT_SETTINGS,
  INITIAL_STUDENTS,
  buildPayments,
  homeworkForStudent,
  lessonsBetween,
  notesForStudent,
  todayStart,
  unpaidBalances,
  weekStart,
} from './tutor-mock.data';
import { dayKey, monthKeyOf, uaeTime, zoned } from '../utils/format.util';

const DAY = 86_400_000;

/** The month key `n` months before the current one. */
function monthBack(n: number): string {
  const d = zoned(Date.now(), 'uae');
  const total = d.getUTCFullYear() * 12 + d.getUTCMonth() - n;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`;
}

describe('sample data reference dates', () => {
  it('uses the real current month rather than a frozen one', () => {
    expect(CURRENT_MONTH).toBe(monthKeyOf(Date.now()));
  });

  it('keeps the sample contact numbers as placeholders', () => {
    expect(DEFAULT_SETTINGS.whatsapp).toBe('+20 100 000 0000');
    for (const student of INITIAL_STUDENTS) {
      expect(student.parent.phone).toMatch(/^\+971 50 000 \d{4}$/);
    }
  });
});

describe('buildPayments', () => {
  const payments = buildPayments(INITIAL_STUDENTS);

  it('covers the current month and the five before it', () => {
    const months = [...new Set(payments.map((p) => p.month))].sort();
    expect(months).toEqual(
      [monthBack(5), monthBack(4), monthBack(3), monthBack(2), monthBack(1), CURRENT_MONTH].sort(),
    );
  });

  it('gives every payment a positive amount and a due date', () => {
    expect(payments.length).toBeGreaterThan(0);
    for (const p of payments) {
      expect(p.amount).toBeGreaterThan(0);
      expect(p.dueMs).toBeGreaterThan(0);
      expect(p.paid).toBeLessThanOrEqual(p.amount);
    }
  });

  it('marks a paid payment as fully paid and dated', () => {
    const paid = payments.filter((p) => p.status === 'paid');
    expect(paid.length).toBeGreaterThan(0);
    for (const p of paid) {
      expect(p.paid).toBe(p.amount);
      expect(p.paidOnMs).toBeGreaterThan(0);
      expect(p.method).toBeTruthy();
    }
  });

  it('does not bill a student before they started', () => {
    const late = INITIAL_STUDENTS.find((s) => s.since);
    if (!late?.since) return;
    for (const p of payments.filter((x) => x.studentId === late.id)) {
      expect(p.month >= monthKeyOf(late.since)).toBe(true);
    }
  });
});

describe('unpaidBalances', () => {
  it('returns only balances that are still owed, largest first', () => {
    const list = unpaidBalances(buildPayments(INITIAL_STUDENTS));
    expect(list.length).toBeGreaterThan(0);
    for (const item of list) {
      expect(item.balance).toBeGreaterThan(0);
      expect(item.status).not.toBe('paid');
    }
    const balances = list.map((x) => x.balance);
    expect([...balances].sort((a, b) => b - a)).toEqual(balances);
  });
});

describe('lessonsBetween', () => {
  const future = todayStart() + 14 * DAY;
  const from = weekStart(future);
  const to = from + 7 * DAY;
  const lessons = lessonsBetween(from, to, INITIAL_STUDENTS, Date.now());

  it('generates one lesson per weekly slot', () => {
    const slots = INITIAL_STUDENTS.reduce((n, s) => n + s.slots.length, 0);
    expect(lessons).toHaveLength(slots);
  });

  it('returns them in start order with unique ids', () => {
    const starts = lessons.map((l) => l.start);
    expect([...starts].sort((a, b) => a - b)).toEqual(starts);
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length);
  });

  it('marks a future week as upcoming', () => {
    expect(lessons.every((l) => l.status === 'upcoming')).toBe(true);
  });

  it('gives each lesson a topic from its subject', () => {
    expect(lessons.every((l) => l.topic.length > 0)).toBe(true);
  });

  it('returns nothing for a range with no slots', () => {
    const empty = lessonsBetween(from, from + DAY, [], Date.now());
    expect(empty).toHaveLength(0);
  });
});

describe('homework and notes', () => {
  const student = INITIAL_STUDENTS[0]!;

  it('gives a long-running student homework with valid statuses', () => {
    const hw = homeworkForStudent(student, 'ar');
    expect(hw.length).toBe(9);
    for (const item of hw) {
      expect(['complete', 'partial', 'none', 'review', 'pending']).toContain(item.status);
      expect(item.title.length).toBeGreaterThan(0);
    }
  });

  it('gives a newly started student no homework yet', () => {
    const recent = INITIAL_STUDENTS.find((s) => s.since);
    if (!recent) return;
    expect(homeworkForStudent(recent, 'ar')).toHaveLength(0);
  });

  it('writes a note for past lessons only', () => {
    const notes = notesForStudent(student, 'ar');
    expect(notes.length).toBeGreaterThan(0);
    for (const note of notes) {
      expect(note.text.length).toBeGreaterThan(0);
      expect(note.date).toBeLessThanOrEqual(Date.now() + DAY);
    }
  });

  it('keeps the seeded cancellations inside the visible week', () => {
    const from = todayStart() - 14 * DAY;
    const to = todayStart() + 7 * DAY;
    const canceled = lessonsBetween(from, to, INITIAL_STUDENTS, Date.now()).filter(
      (l) => l.status === 'canceled',
    );
    expect(canceled.length).toBeGreaterThan(0);
    for (const lesson of canceled) {
      const day = dayKey(lesson.start);
      expect(day >= dayKey(from) && day <= dayKey(to)).toBe(true);
    }
  });
});
