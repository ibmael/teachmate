import type { Homework, HomeworkMark, LessonNote, Student } from '../models/tutor.model';
import type { Lang } from '../utils/format.util';

export interface NoteInput {
  text: string;
  rating: number;
}

export type HomeworkInput = Pick<Homework, 'studentId' | 'subject' | 'title' | 'due'> & {
  worksheetId?: string;
};

/** What the teacher writes down about a student: lesson notes, homework marks, report comments. */
export abstract class RecordsRepository {
  /** Finished and canceled lessons, newest first. A lesson without a note has empty text. */
  abstract notes(student: Student, lang: Lang, from?: number, to?: number): LessonNote[];
  abstract saveNote(lessonId: string, note: NoteInput): void;

  /** Newest due date first. */
  abstract homework(student: Student, lang: Lang): Homework[];
  abstract addHomework(input: HomeworkInput): void;
  abstract markHomework(id: string, mark: HomeworkMark): void;

  abstract comment(studentId: string, month: string): string;
  abstract saveComment(studentId: string, month: string, text: string): void;
}
