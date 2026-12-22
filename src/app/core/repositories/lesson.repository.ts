import type { CreateLessonInput, Lesson, UpdateLessonInput } from '../models/tutor.model';

/**
 * Abstract Lesson data-access contract.
 *
 * Schedule UI → LessonRepository (abstract)
 *   → LocalLessonRepository  (current, on the device)
 *   → HttpLessonRepository   (future, a real backend)
 *
 * UI code must never import the concrete implementation directly.
 */
export abstract class LessonRepository {
  /**
   * Returns all lessons whose start time falls within [from, to).
   * Both timestamps are UTC milliseconds.
   * When called inside Angular's computed() / effect(), this call is tracked
   * reactively by the concrete implementation's internal signals.
   */
  abstract getLessons(from: number, to: number): readonly Lesson[];

  /** Update lesson status to 'done'. */
  abstract markDone(id: string): void;

  /** Update lesson status to 'canceled'. */
  abstract cancelLesson(id: string): void;

  /** Undo a cancellation; the status follows the clock again. */
  abstract restoreLesson(id: string): void;

  /** Add a one-off lesson (not tied to a weekly slot). */
  abstract addLesson(input: CreateLessonInput): void;

  /** Partial-update a one-off lesson's fields or status. */
  abstract updateLesson(id: string, input: UpdateLessonInput): void;

  /** Drops every stored override and one-off lesson. */
  abstract reset(): void;
}
