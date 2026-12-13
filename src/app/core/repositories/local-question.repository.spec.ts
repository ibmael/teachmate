import { TestBed } from '@angular/core/testing';

import { QuestionRepository } from './question.repository';
import { LocalQuestionRepository } from './local-question.repository';
import { SEED_QUESTIONS } from '../data/question-seed.data';

describe('LocalQuestionRepository', () => {
  let repo: QuestionRepository;

  const configure = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: QuestionRepository, useClass: LocalQuestionRepository }],
    });
    repo = TestBed.inject(QuestionRepository);
  };

  beforeEach(() => {
    localStorage.clear();
    configure();
  });

  it('starts from the seed bank', () => {
    expect(repo.getAll()).toHaveLength(SEED_QUESTIONS.length);
    expect(repo.getAll().every((q) => q.text.length > 0)).toBe(true);
  });

  it('creates a question with an id and a timestamp', () => {
    const created = repo.create({
      subject: 'physics',
      grade: 10,
      topic: 'قوانين نيوتن',
      difficulty: 'easy',
      kind: 'mcq',
      text: 'سؤال جديد',
      options: ['أ', 'ب', 'ج', 'د'],
      answer: 'أ',
    });
    expect(created.id).toBeTruthy();
    expect(created.createdAt).toBeGreaterThan(0);
    expect(repo.getAll()[0]).toEqual(created);
    expect(repo.getAll()).toHaveLength(SEED_QUESTIONS.length + 1);
  });

  it('updates a question', () => {
    const first = repo.getAll()[0]!;
    const updated = repo.update(first.id, { difficulty: 'hard', text: 'نص معدّل' });
    expect(updated?.difficulty).toBe('hard');
    expect(repo.getById(first.id)?.text).toBe('نص معدّل');
  });

  it('deletes a question and reports it', () => {
    const first = repo.getAll()[0]!;
    expect(repo.delete(first.id)).toBe(true);
    expect(repo.getById(first.id)).toBeUndefined();
    expect(repo.delete(first.id)).toBe(false);
  });

  it('keeps additions after a reload', () => {
    repo.create({
      subject: 'biology',
      grade: 9,
      topic: 'الخلية',
      difficulty: 'medium',
      kind: 'truefalse',
      text: 'سؤال محفوظ',
      options: [],
      answer: 'صح',
    });
    configure();
    expect(repo.getAll().some((q) => q.text === 'سؤال محفوظ')).toBe(true);
  });

  it('restores the seed bank on reset', () => {
    repo.delete(repo.getAll()[0]!.id);
    repo.reset();
    expect(repo.getAll()).toHaveLength(SEED_QUESTIONS.length);
  });
});
