import { TestBed } from '@angular/core/testing';

import { INITIAL_STUDENTS, todayStart, weekStart } from '../data/tutor-mock.data';
import { LessonRepository } from './lesson.repository';
import { LocalLessonRepository } from './local-lesson.repository';
import { StudentRepository } from './student.repository';
import { LocalStudentRepository } from './local-student.repository';

const DAY = 86_400_000;

describe('LocalLessonRepository', () => {
  let lessons: LessonRepository;
  let students: StudentRepository;
  let from: number;
  let to: number;

  const slots = INITIAL_STUDENTS.reduce((n, s) => n + s.slots.length, 0);

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        { provide: StudentRepository, useClass: LocalStudentRepository },
        { provide: LessonRepository, useClass: LocalLessonRepository },
      ],
    });
    lessons = TestBed.inject(LessonRepository);
    students = TestBed.inject(StudentRepository);
    from = weekStart(todayStart() + 14 * DAY);
    to = from + 7 * DAY;
  });

  it('builds the week from the students weekly slots', () => {
    expect(lessons.getLessons(from, to)).toHaveLength(slots);
  });

  it('marks a lesson done', () => {
    const first = lessons.getLessons(from, to)[0]!;
    lessons.markDone(first.id);
    const after = lessons.getLessons(from, to).find((l) => l.id === first.id);
    expect(after?.status).toBe('done');
  });

  it('cancels a lesson', () => {
    const first = lessons.getLessons(from, to)[0]!;
    lessons.cancelLesson(first.id);
    const after = lessons.getLessons(from, to).find((l) => l.id === first.id);
    expect(after?.status).toBe('canceled');
  });

  it('adds a one-off lesson inside the requested range', () => {
    const startMs = from + 3 * 3_600_000;
    lessons.addLesson({ studentId: 'hamdan', subject: 'chemistry', startMs, duration: 60 });

    const added = lessons.getLessons(from, to).find((l) => l.start === startMs);
    expect(added).toBeDefined();
    expect(added?.studentId).toBe('hamdan');
    expect(added?.subject).toBe('chemistry');
    expect(added?.duration).toBe(60);
    expect(added?.status).toBe('upcoming');
    expect(lessons.getLessons(from, to)).toHaveLength(slots + 1);
  });

  it('moves a one-off lesson when it is updated', () => {
    const startMs = from + 3 * 3_600_000;
    lessons.addLesson({ studentId: 'hamdan', subject: 'physics', startMs, duration: 45 });
    const added = lessons.getLessons(from, to).find((l) => l.start === startMs)!;

    const movedTo = startMs + DAY;
    lessons.updateLesson(added.id, { startMs: movedTo });

    expect(lessons.getLessons(from, to).some((l) => l.start === startMs)).toBe(false);
    const moved = lessons.getLessons(from, to).find((l) => l.start === movedTo);
    expect(moved?.subject).toBe('physics');
    expect(moved?.duration).toBe(45);
  });

  it('drops a deleted student lessons from the schedule', () => {
    const before = lessons.getLessons(from, to).length;
    const removedSlots = students.getById('hamdan')?.slots.length ?? 0;
    students.delete('hamdan');
    const after = lessons.getLessons(from, to);
    expect(after).toHaveLength(before - removedSlots);
    expect(after.some((l) => l.studentId === 'hamdan')).toBe(false);
  });

  it('returns nothing for a range with no lessons', () => {
    expect(lessons.getLessons(from, from)).toHaveLength(0);
  });
});
