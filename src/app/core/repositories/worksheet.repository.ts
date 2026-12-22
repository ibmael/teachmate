import type { Question, Worksheet } from '../models/tutor.model';

/** The question bank and the worksheets built from it. */
export abstract class WorksheetRepository {
  abstract questions(): readonly Question[];
  /** Adds the question, or replaces the one with the same id. */
  abstract saveQuestion(question: Question): void;
  abstract deleteQuestion(id: string): void;

  /** Newest first. */
  abstract worksheets(): readonly Worksheet[];
  abstract saveWorksheet(worksheet: Worksheet): void;
  abstract deleteWorksheet(id: string): void;
}
