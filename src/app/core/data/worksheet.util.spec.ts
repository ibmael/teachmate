import { buildWorksheet, filterQuestions, pickQuestions, topicsFor } from './worksheet.util';
import { SEED_QUESTIONS } from './question-seed.data';
import type { WorksheetRequest } from './worksheet.util';

const request: WorksheetRequest = {
  subject: 'chemistry',
  grade: 10,
  difficulty: 'any',
  topics: [],
  count: 10,
};

describe('filterQuestions', () => {
  it('keeps only the requested subject and grade', () => {
    const found = filterQuestions(SEED_QUESTIONS, request);
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((q) => q.subject === 'chemistry' && q.grade === 10)).toBe(true);
  });

  it('narrows by difficulty', () => {
    const found = filterQuestions(SEED_QUESTIONS, { ...request, difficulty: 'easy' });
    expect(found.every((q) => q.difficulty === 'easy')).toBe(true);
  });

  it('narrows by topic', () => {
    const topic = SEED_QUESTIONS.find((q) => q.subject === 'chemistry' && q.grade === 10)!.topic;
    const found = filterQuestions(SEED_QUESTIONS, { ...request, topics: [topic] });
    expect(found.every((q) => q.topic === topic)).toBe(true);
  });

  it('returns nothing when nothing matches', () => {
    expect(filterQuestions(SEED_QUESTIONS, { ...request, grade: 12, topics: ['لا يوجد'] })).toEqual([]);
  });
});

describe('pickQuestions', () => {
  it('never returns more than the count asked for', () => {
    expect(pickQuestions(SEED_QUESTIONS, { ...request, count: 1 })).toHaveLength(1);
  });

  it('never returns more than the bank holds', () => {
    const all = filterQuestions(SEED_QUESTIONS, request);
    expect(pickQuestions(SEED_QUESTIONS, { ...request, count: 99 })).toHaveLength(all.length);
  });

  it('does not repeat a question', () => {
    const picked = pickQuestions(SEED_QUESTIONS, { ...request, count: 5 });
    expect(new Set(picked.map((q) => q.id)).size).toBe(picked.length);
  });

  it('is deterministic with a pinned random source', () => {
    const first = pickQuestions(SEED_QUESTIONS, request, () => 0.5);
    const second = pickQuestions(SEED_QUESTIONS, request, () => 0.5);
    expect(first.map((q) => q.id)).toEqual(second.map((q) => q.id));
  });
});

describe('buildWorksheet', () => {
  it('carries the title, the request and the questions', () => {
    const sheet = buildWorksheet(SEED_QUESTIONS, { ...request, count: 2 }, 'ورقة الروابط');
    expect(sheet.title).toBe('ورقة الروابط');
    expect(sheet.subject).toBe('chemistry');
    expect(sheet.questions.length).toBeLessThanOrEqual(2);
    expect(sheet.generatedAt).toBeGreaterThan(0);
  });
});

describe('topicsFor', () => {
  it('lists the topics available for a subject and grade with counts', () => {
    const topics = topicsFor(SEED_QUESTIONS, 'chemistry', 10);
    expect(topics.length).toBeGreaterThan(0);
    expect(topics.every((t) => t.count > 0)).toBe(true);
  });

  it('is empty for a subject with no questions at that grade', () => {
    expect(topicsFor(SEED_QUESTIONS, 'geology', 4)).toEqual([]);
  });
});
