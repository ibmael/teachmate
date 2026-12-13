import { Injectable, inject, signal } from '@angular/core';

import { CURRENT_MONTH, INITIAL_STUDENTS, todayStart } from '../data/tutor-mock.data';
import type { CreateStudentInput, Student, UpdateStudentInput } from '../models/tutor.model';
import { StorageService } from '../storage/storage.service';
import { StudentRepository } from './student.repository';

const KEY = 'students';

/**
 * Students live on the device. `INITIAL_STUDENTS` is only the seed used the
 * first time the app runs; after that the stored list wins and every mutation
 * is written straight back.
 */
@Injectable()
export class LocalStudentRepository extends StudentRepository {
  private readonly storage = inject(StorageService);

  private readonly studentsState = signal<readonly Student[]>(
    this.storage.read<readonly Student[]>(KEY, INITIAL_STUDENTS),
  );

  override readonly students = this.studentsState.asReadonly();

  override getAll(): readonly Student[] {
    return this.studentsState();
  }

  override getById(id: string): Student | undefined {
    return this.studentsState().find((s) => s.id === id);
  }

  override create(input: CreateStudentInput): Student {
    const id = `st-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const created: Student = {
      ...input,
      id,
      startedAt: CURRENT_MONTH,
      weakPoints: [],
      strengths: [],
      progress: [0, 0, 0, 0, 0, 0],
      attendance: 100,
      since: todayStart(),
    };
    this.studentsState.update((list) => [created, ...list]);
    this.persist();
    return created;
  }

  override update(id: string, input: UpdateStudentInput): Student | undefined {
    let updated: Student | undefined;
    this.studentsState.update((list) =>
      list.map((student) => {
        if (student.id !== id) return student;
        updated = {
          ...student,
          ...input,
          parent: input.parent ? { ...student.parent, ...input.parent } : student.parent,
          subjects: input.subjects ? [...input.subjects] : student.subjects,
          slots: input.slots ? input.slots.map((slot) => ({ ...slot })) : student.slots,
        };
        return updated;
      }),
    );
    if (updated) this.persist();
    return updated;
  }

  override delete(id: string): boolean {
    const before = this.studentsState().length;
    this.studentsState.update((list) => list.filter((s) => s.id !== id));
    const removed = this.studentsState().length < before;
    if (removed) this.persist();
    return removed;
  }

  override reset(): void {
    this.studentsState.set(INITIAL_STUDENTS);
    this.persist();
  }

  private persist(): void {
    this.storage.write(KEY, this.studentsState());
  }
}
