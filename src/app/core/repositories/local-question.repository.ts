import { Injectable, inject, signal } from '@angular/core';

import { SEED_QUESTIONS } from '../data/question-seed.data';
import type { CreateQuestionInput, Question, UpdateQuestionInput } from '../models/question.model';
import { StorageService } from '../storage/storage.service';
import { QuestionRepository } from './question.repository';

const KEY = 'questions';

@Injectable()
export class LocalQuestionRepository extends QuestionRepository {
  private readonly storage = inject(StorageService);

  private readonly state = signal<readonly Question[]>(
    // Older versions could save the grade as text, which hid the question from every filter.
    this.storage
      .read<readonly Question[]>(KEY, SEED_QUESTIONS)
      .map((q) => ({ ...q, grade: Number(q.grade) as Question['grade'] })),
  );

  override readonly questions = this.state.asReadonly();

  override getAll(): readonly Question[] {
    return this.state();
  }

  override getById(id: string): Question | undefined {
    return this.state().find((q) => q.id === id);
  }

  override create(input: CreateQuestionInput): Question {
    const created: Question = {
      ...input,
      options: [...(input.options ?? [])],
      id: `q-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: Date.now(),
    };
    this.state.update((list) => [created, ...list]);
    this.persist();
    return created;
  }

  override update(id: string, input: UpdateQuestionInput): Question | undefined {
    let updated: Question | undefined;
    this.state.update((list) =>
      list.map((q) => {
        if (q.id !== id) return q;
        updated = { ...q, ...input, options: input.options ? [...input.options] : q.options };
        return updated;
      }),
    );
    if (updated) this.persist();
    return updated;
  }

  override delete(id: string): boolean {
    const before = this.state().length;
    this.state.update((list) => list.filter((q) => q.id !== id));
    const removed = this.state().length < before;
    if (removed) this.persist();
    return removed;
  }

  override reset(): void {
    this.state.set(SEED_QUESTIONS);
    this.persist();
  }

  private persist(): void {
    this.storage.write(KEY, this.state());
  }
}
