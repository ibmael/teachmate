import type { Difficulty, Question, QuestionType, SubjectId } from '../models/tutor.model';
import type { Lang } from './format.util';

export interface WorksheetCriteria {
  subject: SubjectId;
  lang: Lang;
  /** Empty: every topic. */
  topics: readonly string[];
  difficulty: Difficulty | '';
  type: QuestionType | '';
}

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export function matchingQuestions(bank: readonly Question[], c: WorksheetCriteria): Question[] {
  return bank.filter(
    (q) =>
      q.subject === c.subject &&
      q[c.lang] !== undefined &&
      (!c.topics.length || c.topics.includes(q.topic)) &&
      (!c.difficulty || q.difficulty === c.difficulty) &&
      (!c.type || q.type === c.type),
  );
}

/** Random questions with their options in random order (the bank keeps the right one first). */
export function pickQuestions(pool: readonly Question[], count: number, lang: Lang): Question[] {
  return shuffle(pool)
    .slice(0, count)
    .map((q) => {
      const body = q[lang];
      return body?.options ? { ...q, [lang]: { ...body, options: shuffle(body.options) } } : q;
    });
}
