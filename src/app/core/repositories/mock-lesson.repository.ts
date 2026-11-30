import { Injectable, inject, signal } from '@angular/core';

import { lessonsBetween } from '../data/tutor-mock.data';
import {
  type CreateLessonInput,
  type Lesson,
  type LessonStatus,
  type UpdateLessonInput,
} from '../models/tutor.model';
import { ClockService } from '../services/clock.service';
import { StudentRepository } from './student.repository';
import { LessonRepository } from './lesson.repository';

/**
 * In-memory lesson repository.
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

  /** IDs whose status is overridden (cancelled by teacher or marked done). */
  private readonly statusOverrides = signal(new Map<string, LessonStatus>([
    // Pre-seeded cancellations from the reference data
    ['sultan-2026-11-26-1', 'canceled'],
    ['rashid-2026-11-17-0', 'canceled'],
    ['aisha-2026-12-02-1', 'canceled'],
  ]));

  /** One-off lessons added via the Add Lesson form. */
  private readonly oneOffLessons = signal<readonly Lesson[]>([]);

  override getLessons(from: number, to: number): readonly Lesson[] {
    // Reactive reads — Angular tracks these inside computed()
    const students = this.studentRepo.students();
    const nowMs = this.clock.now();
    const overrides = this.statusOverrides();
    const added = this.oneOffLessons();

    const base = lessonsBetween(from, to, students, nowMs);
    const withOverrides = base.map((l): Lesson =>
      overrides.has(l.id) ? { ...l, status: overrides.get(l.id)! } : l,
    );

    const addedInRange = added
      .filter((l) => l.start >= from && l.start < to)
      .map((l): Lesson => {
        if (overrides.has(l.id)) return { ...l, status: overrides.get(l.id)! };
        const end = l.start + l.duration * 60_000;
        const status: LessonStatus = end <= nowMs ? 'done' : l.start <= nowMs ? 'live' : 'upcoming';
        return { ...l, status };
      });
    return [...withOverrides, ...addedInRange].sort((a, b) => a.start - b.start);
  }

  override markDone(id: string): void {
    this.statusOverrides.update((m) => new Map([...m, [id, 'done']]));
  }

  override cancelLesson(id: string): void {
    this.statusOverrides.update((m) => new Map([...m, [id, 'canceled']]));
  }

  override addLesson(input: CreateLessonInput): void {
    const nowMs = this.clock.now();
    const end = input.startMs + input.duration * 60_000;
    const lesson: Lesson = {
      id: `one-off-${Date.now()}`,
      studentId: input.studentId,
      subject: input.subject,
      start: input.startMs,
      duration: input.duration,
      status: end <= nowMs ? 'done' : input.startMs <= nowMs ? 'live' : 'upcoming',
      topic: '',
    };
    this.oneOffLessons.update((ls) => [...ls, lesson]);
  }

  override updateLesson(id: string, input: UpdateLessonInput): void {
    if (input.status) {
      this.statusOverrides.update((m) => new Map([...m, [id, input.status!]]));
    }
    // Update one-off lesson fields
    this.oneOffLessons.update((ls) =>
      ls.map((l): Lesson =>
        l.id === id
          ? {
              ...l,
              ...(input.studentId !== undefined && { studentId: input.studentId }),
              ...(input.subject !== undefined && { subject: input.subject }),
              ...(input.startMs !== undefined && { start: input.startMs }),
              ...(input.duration !== undefined && { duration: input.duration }),
            }
          : l,
      ),
    );
  }
}
