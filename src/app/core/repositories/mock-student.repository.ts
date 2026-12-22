import { Injectable } from '@angular/core';

import { INITIAL_STUDENTS, todayStart } from '../data/tutor-mock.data';
import type { CreateStudentInput, Student, UpdateStudentInput } from '../models/tutor.model';
import { monthKeyOf } from '../utils/format.util';
import { createStore } from '../utils/store.util';
import { StudentRepository } from './student.repository';

/** Students kept in the browser, starting from the sample list. */
@Injectable()
export class MockStudentRepository extends StudentRepository {
  private readonly store = createStore<readonly Student[]>(
    'ta-students',
    () => INITIAL_STUDENTS,
    Array.isArray,
  );

  override readonly students = this.store.value;

  override getAll(): readonly Student[] {
    return this.students();
  }

  override getById(id: string): Student | undefined {
    return this.students().find((s) => s.id === id);
  }

  override create(input: CreateStudentInput): Student {
    const id = `st-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const created: Student = {
      ...input,
      id,
      startedAt: monthKeyOf(Date.now()),
      progress: [],
      attendance: 100,
      since: todayStart(Date.now()),
    };
    this.store.update((list) => [created, ...list]);
    return created;
  }

  override update(id: string, input: UpdateStudentInput): Student | undefined {
    let updated: Student | undefined;
    const today = todayStart(Date.now());
    const month = monthKeyOf(today);
    this.store.update((list) =>
      list.map((student) => {
        if (student.id !== id) return student;
        updated = {
          ...student,
          ...input,
          parent: input.parent ? { ...student.parent, ...input.parent } : student.parent,
          subjects: input.subjects ? [...input.subjects] : student.subjects,
          slots: input.slots ? input.slots.map((slot) => ({ ...slot })) : student.slots,
        };
        // Changes apply from today (times) or this month (price); the past keeps its old values.
        // History is ordered oldest first, and a second change in the same period adds nothing.
        const slotHistory = student.slotHistory ?? [];
        if (
          JSON.stringify(updated.slots) !== JSON.stringify(student.slots) &&
          slotHistory.at(-1)?.until !== today
        ) {
          updated.slotHistory = [...slotHistory, { until: today, slots: student.slots }];
        }
        const rateHistory = student.rateHistory ?? [];
        if (updated.rate !== student.rate && rateHistory.at(-1)?.until !== month) {
          updated.rateHistory = [...rateHistory, { until: month, rate: student.rate }];
        }
        return updated;
      }),
    );
    return updated;
  }

  override delete(id: string): boolean {
    const before = this.students().length;
    this.store.update((list) => list.filter((s) => s.id !== id));
    return this.students().length < before;
  }
}
