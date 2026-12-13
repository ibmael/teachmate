import { Injectable, inject, signal } from '@angular/core';

import { lessonsBetween } from '../data/tutor-mock.data';
import {
  type CreateLessonInput,
  type Lesson,
  type LessonStatus,
  type UpdateLessonInput,
} from '../models/tutor.model';
import { StorageService } from '../storage/storage.service';
import { ClockService } from '../services/clock.service';
import { StudentRepository } from './student.repository';
import { LessonRepository } from './lesson.repository';

const OVERRIDES_KEY = 'lesson-status';
const ONE_OFF_KEY = 'one-off-lessons';

/**
 * Lessons are generated from each student's weekly slots, then overlaid with
 * the two things a tutor actually changes: a status she set (done, canceled)
 * and the one-off lessons she added. Both are stored on the device.
 */
@Injectable()
export class LocalLessonRepository extends LessonRepository {
  private readonly studentRepo = inject(StudentRepository);
  private readonly clock = inject(ClockService);
  private readonly storage = inject(StorageService);

  private readonly statusOverrides = signal<ReadonlyMap<string, LessonStatus>>(
    new Map(Object.entries(this.storage.read<Record<string, LessonStatus>>(OVERRIDES_KEY, {}))),
  );

  private readonly oneOffLessons = signal<readonly Lesson[]>(
    this.storage.read<readonly Lesson[]>(ONE_OFF_KEY, []),
  );

  override getLessons(from: number, to: number): readonly Lesson[] {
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
    this.setStatus(id, 'done');
  }

  override cancelLesson(id: string): void {
    this.setStatus(id, 'canceled');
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
    this.storage.write(ONE_OFF_KEY, this.oneOffLessons());
  }

  override updateLesson(id: string, input: UpdateLessonInput): void {
    if (input.status) this.setStatus(id, input.status);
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
    this.storage.write(ONE_OFF_KEY, this.oneOffLessons());
  }

  override reset(): void {
    this.statusOverrides.set(new Map());
    this.oneOffLessons.set([]);
    this.storage.write(OVERRIDES_KEY, {});
    this.storage.write(ONE_OFF_KEY, []);
  }

  private setStatus(id: string, status: LessonStatus): void {
    this.statusOverrides.update((m) => new Map([...m, [id, status]]));
    this.storage.write(OVERRIDES_KEY, Object.fromEntries(this.statusOverrides()));
  }
}
