import { Injectable } from '@angular/core';

import { SAMPLE_QUESTIONS } from '../data/questions.data';
import type { Question, Worksheet } from '../models/tutor.model';
import { createStore } from '../utils/store.util';
import { WorksheetRepository } from './worksheet.repository';

const upsert = <T extends { id: string }>(list: readonly T[], item: T): readonly T[] =>
  list.some((x) => x.id === item.id)
    ? list.map((x) => (x.id === item.id ? item : x))
    : [item, ...list];

@Injectable()
export class MockWorksheetRepository extends WorksheetRepository {
  private readonly questionStore = createStore<readonly Question[]>(
    'ta-questions',
    () => SAMPLE_QUESTIONS,
    Array.isArray,
  );
  private readonly worksheetStore = createStore<readonly Worksheet[]>(
    'ta-worksheets',
    () => [],
    Array.isArray,
  );

  override questions(): readonly Question[] {
    return this.questionStore.value();
  }

  override saveQuestion(question: Question): void {
    this.questionStore.update((list) => upsert(list, question));
  }

  override deleteQuestion(id: string): void {
    this.questionStore.update((list) => list.filter((q) => q.id !== id));
  }

  override worksheets(): readonly Worksheet[] {
    return this.worksheetStore.value();
  }

  override saveWorksheet(worksheet: Worksheet): void {
    this.worksheetStore.update((list) => upsert(list, worksheet));
  }

  override deleteWorksheet(id: string): void {
    this.worksheetStore.update((list) => list.filter((w) => w.id !== id));
  }
}
