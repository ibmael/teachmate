import type { HomeworkMark, Student } from '../models/tutor.model';
import type { Homework, LessonNote, SubjectId } from '../models/tutor.model';
import type { Lang } from '../utils/format.util';

export interface CreateHomeworkInput {
  studentId: string;
  subject: SubjectId;
  title: string;
  /** UTC milliseconds. */
  due: number;
}

/** What the tutor writes down about a student: lesson notes and homework. */
export abstract class RecordsRepository {
  /** Past and canceled lessons, newest first. `text` is empty until a note is written. */
  abstract notesFor(student: Student, lang: Lang): LessonNote[];
  abstract saveNote(lessonId: string, text: string, rating: number): void;

  /** Newest due date first. */
  abstract homeworkFor(studentId: string, lang: Lang): Homework[];
  abstract addHomework(input: CreateHomeworkInput): void;
  /** Pass null to take a mark back. */
  abstract markHomework(id: string, mark: HomeworkMark | null): void;
  abstract deleteHomework(id: string): void;

  abstract reset(): void;
}
