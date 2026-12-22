import { Injectable, inject } from '@angular/core';

import { lessonsBetween } from '../data/tutor-mock.data';
import {
  type CreateLessonInput,
  type Lesson,
  type LessonStatus,
  type UpdateLessonInput,
} from '../models/tutor.model';
import { ClockService } from '../services/clock.service';
import { newId } from '../utils/format.util';
import { createStore, isRecord } from '../utils/store.util';
import { StudentRepository } from './student.repository';
import { LessonRepository } from './lesson.repository';

interface LessonState {
  /** Status set by the teacher, by lesson id. */
  status: Record<string, LessonStatus>;
  /** One-off lessons added via the Add Lesson form. */
  added: Lesson[];
}

/**
 * Lesson repository kept in the browser.
 * Generates recurring lessons from student weekly slots via lessonsBetween(),
 * then overlays status overrides (cancellations, done) and one-off lessons.
 *
 * Replace with HttpLessonRepository when the API is ready — the Schedule UI
 * does not need to change.
 */
@Injectable()
export class MockLessonRepository extends LessonRepository {
  private readonly studentRepo = inject(StudentRepository);
  private readonly clock = inject(ClockService);

  private readonly store = createStore<LessonState>(
    'ta-lessons',
    () => ({ status: {}, added: [] }),
    isRecord,
  );

  override getLessons(from: number, to: number): readonly Lesson[] {
    // Reactive reads — Angular tracks these inside computed()
    const students = this.studentRepo.students();
    const nowMs = this.clock.minute();
    const { status, added } = this.store.value();
    const known = new Set(students.map((s) => s.id));

    const addedInRange = added
      .filter((l) => l.start >= from && l.start < to && known.has(l.studentId))
      .map((l): Lesson => ({ ...l, status: this.statusAt(l, nowMs) }));

    return [...lessonsBetween(from, to, students, nowMs), ...addedInRange]
      .map((l): Lesson => ({ ...l, status: status[l.id] ?? l.status }))
      .sort((a, b) => a.start - b.start);
  }

  override markDone(id: string): void {
    this.setStatus(id, 'done');
  }

  override cancelLesson(id: string): void {
    this.setStatus(id, 'canceled');
  }

  override restoreLesson(id: string): void {
    this.store.update((s) => {
      const { [id]: _removed, ...status } = s.status;
      return { ...s, status };
    });
  }

  override addLesson(input: CreateLessonInput): void {
    const lesson: Lesson = {
      id: newId('one-off'),
      studentId: input.studentId,
      subject: input.subject,
      start: input.startMs,
      duration: input.duration,
      status: 'upcoming',
      topic: '',
    };
    this.store.update((s) => ({ ...s, added: [...s.added, lesson] }));
  }

  override updateLesson(id: string, input: UpdateLessonInput): void {
    if (input.status) this.setStatus(id, input.status);
    this.store.update((s) => ({
      ...s,
      added: s.added.map((l): Lesson =>
        l.id === id
          ? {
              ...l,
              studentId: input.studentId ?? l.studentId,
              subject: input.subject ?? l.subject,
              start: input.startMs ?? l.start,
              duration: input.duration ?? l.duration,
            }
          : l,
      ),
    }));
  }

  private setStatus(id: string, status: LessonStatus): void {
    this.store.update((s) => ({ ...s, status: { ...s.status, [id]: status } }));
  }

  private statusAt(l: Lesson, nowMs: number): LessonStatus {
    if (l.start + l.duration * 60_000 <= nowMs) return 'done';
    return l.start <= nowMs ? 'live' : 'upcoming';
  }
}
