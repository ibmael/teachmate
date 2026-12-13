import type { Signal } from '@angular/core';

import type { CreateStudentInput, Student, UpdateStudentInput } from '../models/tutor.model';

export abstract class StudentRepository {
  abstract readonly students: Signal<readonly Student[]>;
  abstract getAll(): readonly Student[];
  abstract getById(id: string): Student | undefined;
  abstract create(input: CreateStudentInput): Student;
  abstract update(id: string, input: UpdateStudentInput): Student | undefined;
  abstract delete(id: string): boolean;
  /** Restores the seeded sample students, used by the reset action in settings. */
  abstract reset(): void;
}
