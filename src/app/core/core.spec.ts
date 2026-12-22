import { TestBed } from '@angular/core/testing';

import { appConfig } from '../app.config';
import { SAMPLE_QUESTIONS } from './data/questions.data';
import { TOPICS } from './data/tutor-mock.data';
import type { CreateStudentInput } from './models/tutor.model';
import { LessonRepository } from './repositories/lesson.repository';
import { PaymentRepository } from './repositories/payment.repository';
import { RecordsRepository } from './repositories/records.repository';
import { StudentRepository } from './repositories/student.repository';
import { BackupService } from './services/backup.service';
import { ClockService } from './services/clock.service';
import { monthStartMs, nextMonthKey, uaeTime } from './utils/format.util';
import { resetAnchorCache } from './utils/store.util';
import { pickQuestions } from './utils/worksheet.util';

const DAY = 86_400_000;
/** Tuesday 8 Dec 2026, noon UAE. */
const START = uaeTime(2026, 11, 8, 12);

const NEW_STUDENT: CreateStudentInput = {
  name: 'طالب جديد',
  gender: 'm',
  grade: 9,
  school: 'مدرسة',
  curriculum: 'الأمريكي',
  emirate: 'دبي',
  subjects: ['physics'],
  parent: { name: 'ولي', relation: 'الأب', phone: '+971 50 000 0000' },
  rate: 500,
  slots: [{ day: 3, hour: 16, minute: 0, duration: 60, subject: 'physics' }],
  weakPoints: [],
  strengths: [],
};

/** A fresh app over the same localStorage, as after a page refresh. */
function boot() {
  TestBed.resetTestingModule();
  resetAnchorCache();
  TestBed.configureTestingModule({ providers: appConfig.providers });
  return {
    students: TestBed.inject(StudentRepository),
    lessons: TestBed.inject(LessonRepository),
    payments: TestBed.inject(PaymentRepository),
    records: TestBed.inject(RecordsRepository),
    clock: TestBed.inject(ClockService),
    backup: TestBed.inject(BackupService),
  };
}

function goTo(app: ReturnType<typeof boot>, ms: number): void {
  vi.setSystemTime(ms);
  app.clock.now.set(ms);
}

describe('stored data', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: START });
    // Node's own unconfigured localStorage hides the one from jsdom.
    const data = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
      removeItem: (k: string) => void data.delete(k),
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const billOf = (app: ReturnType<typeof boot>, id: string, month: string) =>
    app.payments.bills().find((b) => b.studentId === id && b.month === month);

  it('keeps students, lessons and payments after a refresh', () => {
    let app = boot();
    const s = app.students.create(NEW_STUDENT);
    app.lessons.addLesson({ studentId: s.id, subject: 'physics', startMs: START + DAY / 24, duration: 60 });
    app.payments.record({ studentId: s.id, month: '2026-12', amount: 300, method: 'cash', paidOnMs: START });

    app = boot();
    expect(app.students.getById(s.id)?.name).toBe('طالب جديد');
    expect(app.lessons.getLessons(START, START + DAY / 2).some((l) => l.studentId === s.id)).toBe(true);
    // Wednesdays 9, 16, 23, 30 Dec plus the added lesson.
    expect(billOf(app, s.id, '2026-12')).toMatchObject({ lessons: 5, amount: 2500, paid: 300, status: 'partial' });
  });

  it('takes canceled lessons off the bill and puts restored ones back', () => {
    const app = boot();
    const s = app.students.create(NEW_STUDENT);
    const lesson = app.lessons.getLessons(START, START + 7 * DAY).find((l) => l.studentId === s.id)!;
    app.lessons.cancelLesson(lesson.id);
    expect(billOf(app, s.id, '2026-12')?.lessons).toBe(3);
    app.lessons.restoreLesson(lesson.id);
    expect(billOf(app, s.id, '2026-12')?.lessons).toBe(4);
  });

  it('turns an unpaid bill overdue after the 25th and paid once settled', () => {
    const app = boot();
    const s = app.students.create(NEW_STUDENT);
    expect(billOf(app, s.id, '2026-12')?.status).toBe('pending');
    goTo(app, uaeTime(2026, 11, 26, 9));
    expect(billOf(app, s.id, '2026-12')?.status).toBe('overdue');
    app.payments.record({ studentId: s.id, month: '2026-12', amount: 2000, method: 'cash', paidOnMs: START });
    expect(billOf(app, s.id, '2026-12')?.status).toBe('paid');
  });

  it('leaves past months alone when price or weekly times change', () => {
    const app = boot();
    const s = app.students.create(NEW_STUDENT);
    goTo(app, uaeTime(2027, 0, 10, 12));
    app.students.update(s.id, {
      rate: 900,
      slots: [
        { day: 1, hour: 10, minute: 0, duration: 60, subject: 'physics' },
        { day: 2, hour: 10, minute: 0, duration: 60, subject: 'physics' },
      ],
    });
    expect(billOf(app, s.id, '2026-12')).toMatchObject({ lessons: 4, rate: 500, amount: 2000 });
    expect(billOf(app, s.id, '2027-01')?.rate).toBe(900);
  });

  it('never invents cancellations or notes for lessons after the first visit', () => {
    const app = boot();
    goTo(app, START + 90 * DAY);
    const since = app.lessons.getLessons(uaeTime(2026, 11, 9, 0), uaeTime(2027, 2, 1, 0));
    expect(since.length).toBeGreaterThan(100);
    expect(since.every((l) => l.status === 'done')).toBe(true);
    const notes = app.records.notes(app.students.getAll()[0]!, 'ar', uaeTime(2026, 11, 9, 0), uaeTime(2027, 2, 1, 0));
    expect(notes.every((n) => n.text === '')).toBe(true);
  });

  it('restores a backup, and refuses a damaged file without touching the data', () => {
    let app = boot();
    const s = app.students.create(NEW_STUDENT);
    const copy = app.backup.export();
    expect(app.backup.startEmpty()).toBe(true);
    app = boot();
    expect(app.students.getAll()).toEqual([]);
    expect(app.payments.bills()).toEqual([]);

    expect(app.backup.restore('{"app":"tutor-angular","data":{"ta-students":[{"id":1}]}}')).toBe(false);
    expect(app.backup.restore('not json')).toBe(false);
    expect(boot().students.getAll()).toEqual([]);

    expect(app.backup.restore(copy)).toBe(true);
    expect(boot().students.getById(s.id)?.name).toBe('طالب جديد');
  });
});

describe('question bank', () => {
  it('has valid questions in both languages for every topic', () => {
    for (const q of SAMPLE_QUESTIONS) {
      expect(TOPICS[q.subject]).toContain(q.topic);
      for (const body of [q.ar!, q.en!]) {
        expect(body.text && body.answer).toBeTruthy();
        expect([body.text, body.answer].every((t) => (t.split('`').length - 1) % 2 === 0)).toBe(true);
        if (q.type === 'mcq') expect(new Set(body.options).size).toBe(4);
        if (q.type === 'mcq') expect(body.options).toContain(body.answer);
      }
    }
    for (const [subject, topics] of Object.entries(TOPICS)) {
      for (const topic of topics) {
        expect(SAMPLE_QUESTIONS.some((q) => q.subject === subject && q.topic === topic)).toBe(true);
      }
    }
  });

  it('picks without repeats and keeps the answer among the options', () => {
    const picked = pickQuestions(SAMPLE_QUESTIONS, 30, 'ar');
    expect(new Set(picked.map((q) => q.id)).size).toBe(30);
    for (const q of picked) if (q.type === 'mcq') expect(q.ar!.options).toContain(q.ar!.answer);
  });
});

it('steps over the year end in month keys', () => {
  expect(nextMonthKey('2026-12')).toBe('2027-01');
  expect(monthStartMs('2027-01')).toBe(uaeTime(2027, 0, 1, 0));
});
