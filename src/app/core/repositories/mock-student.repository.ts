import { Injectable, signal } from '@angular/core';

import { CURRENT_MONTH, INITIAL_STUDENTS, todayStart } from '../data/tutor-mock.data';
import type { CreateStudentInput, Student, UpdateStudentInput } from '../models/tutor.model';
import { StudentRepository } from './student.repository';

@Injectable()
export class MockStudentRepository extends StudentRepository {
  private readonly studentsState = signal<readonly Student[]>(INITIAL_STUDENTS);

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
    return updated;
  }

  override delete(id: string): boolean {
    const before = this.studentsState().length;
    this.studentsState.update((list) => list.filter((s) => s.id !== id));
    return this.studentsState().length < before;
  }
}
