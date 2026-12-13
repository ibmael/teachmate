import type { Difficulty, Question } from '../models/question.model';
import type { Grade, SubjectId } from '../models/tutor.model';

export interface WorksheetRequest {
  subject: SubjectId;
  grade: Grade;
  difficulty: Difficulty | 'any';
  topics: string[];
  count: number;
}

export interface Worksheet {
  title: string;
  subject: SubjectId;
  grade: Grade;
  difficulty: Difficulty | 'any';
  questions: Question[];
  generatedAt: number;
}

/** Every question that fits the request, in bank order. */
export function filterQuestions(all: readonly Question[], request: WorksheetRequest): Question[] {
  return all.filter(
    (question) =>
      question.subject === request.subject &&
      question.grade === request.grade &&
      (request.difficulty === 'any' || question.difficulty === request.difficulty) &&
      (request.topics.length === 0 || request.topics.includes(question.topic)),
  );
}

/**
 * A shuffled selection, capped at the requested count and at what the bank
 * actually holds. The random source is injectable so a test can pin it.
 */
export function pickQuestions(
  all: readonly Question[],
  request: WorksheetRequest,
  random: () => number = Math.random,
): Question[] {
  const pool = [...filterQuestions(all, request)];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  return pool.slice(0, Math.max(0, Math.min(request.count, pool.length)));
}

export function buildWorksheet(
  all: readonly Question[],
  request: WorksheetRequest,
  title: string,
  random: () => number = Math.random,
): Worksheet {
  return {
    title,
    subject: request.subject,
    grade: request.grade,
    difficulty: request.difficulty,
    questions: pickQuestions(all, request, random),
    generatedAt: Date.now(),
  };
}

/** Distinct topics in the bank for a subject and grade, for the picker. */
export function topicsFor(
  all: readonly Question[],
  subject: SubjectId,
  grade: Grade,
): { topic: string; topicEn?: string; count: number }[] {
  const map = new Map<string, { topic: string; topicEn?: string; count: number }>();
  for (const question of all) {
    if (question.subject !== subject || question.grade !== grade) continue;
    const existing = map.get(question.topic);
    if (existing) existing.count++;
    else map.set(question.topic, { topic: question.topic, topicEn: question.topicEn, count: 1 });
  }
  return [...map.values()].sort((a, b) => b.count - a.count);
}
