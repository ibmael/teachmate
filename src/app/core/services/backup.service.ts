import { Injectable, inject } from '@angular/core';

import { PaymentRepository } from '../repositories/payment.repository';
import { QuestionRepository } from '../repositories/question.repository';
import { SettingsRepository } from '../repositories/settings.repository';
import { StudentRepository } from '../repositories/student.repository';
import { StorageService } from '../storage/storage.service';

/** Storage keys in a backup, each with the shape it must have. */
const KEYS = {
  settings: 'object',
  students: 'array',
  payments: 'array',
  questions: 'array',
  'lesson-status': 'object',
  'one-off-lessons': 'array',
  records: 'object',
} as const;

type BackupKey = keyof typeof KEYS;
export type BackupData = Partial<Record<BackupKey, unknown>>;

@Injectable({ providedIn: 'root' })
export class BackupService {
  private readonly storage = inject(StorageService);
  private readonly settings = inject(SettingsRepository);
  private readonly students = inject(StudentRepository);
  private readonly payments = inject(PaymentRepository);
  private readonly questions = inject(QuestionRepository);

  /** Everything the app keeps, as JSON text. */
  create(): string {
    const data: BackupData = {
      settings: this.settings.get(),
      students: this.students.getAll(),
      payments: this.payments.getAll(),
      questions: this.questions.getAll(),
      'lesson-status': this.storage.read('lesson-status', {}),
      'one-off-lessons': this.storage.read('one-off-lessons', []),
    };
    const records = this.storage.read<unknown>('records', null);
    if (records) data.records = records;
    return JSON.stringify({ exportedAt: new Date().toISOString(), ...data }, null, 2);
  }

  /** The backup inside a file's text, or null when it is not one of ours. */
  parse(text: string): BackupData | null {
    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch {
      return null;
    }
    if (!isObject(raw)) return null;
    const data: BackupData = {};
    for (const key of Object.keys(KEYS) as BackupKey[]) {
      const value = raw[key];
      if (value === undefined) continue;
      if (KEYS[key] === 'array' ? !Array.isArray(value) : !isObject(value)) return null;
      data[key] = value;
    }
    if (!isObject(data.settings) || !Array.isArray(data.students)) return null;
    const studentsOk = data.students.every(
      (s) =>
        isObject(s) &&
        typeof s['id'] === 'string' &&
        typeof s['name'] === 'string' &&
        isObject(s['parent']) &&
        ['slots', 'subjects', 'progress', 'weakPoints', 'strengths'].every((k) => Array.isArray(s[k])),
    );
    const records = data.records as Record<string, unknown> | undefined;
    const recordsOk = !records || (isObject(records['notes']) && Array.isArray(records['homework']));
    return studentsOk && recordsOk ? data : null;
  }

  /** Replaces what is stored. The page must reload afterwards to read it. */
  restore(data: BackupData): void {
    for (const key of Object.keys(KEYS) as BackupKey[]) {
      if (data[key] === undefined) this.storage.remove(key);
      else this.storage.write(key, data[key]);
    }
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
