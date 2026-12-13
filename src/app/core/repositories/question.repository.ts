import type { Signal } from '@angular/core';

import type { CreateQuestionInput, Question, UpdateQuestionInput } from '../models/question.model';

/** The tutor's own question bank, the source the worksheet generator draws from. */
export abstract class QuestionRepository {
  abstract readonly questions: Signal<readonly Question[]>;
  abstract getAll(): readonly Question[];
  abstract getById(id: string): Question | undefined;
  abstract create(input: CreateQuestionInput): Question;
  abstract update(id: string, input: UpdateQuestionInput): Question | undefined;
  abstract delete(id: string): boolean;
  abstract reset(): void;
}
