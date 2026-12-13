import type { Signal } from '@angular/core';

import type { PayMethod, Payment } from '../models/tutor.model';

export interface PaymentUpsert {
  studentId: string;
  month: string;
  lessons: number;
  rate: number;
  amount: number;
  paid: number;
  dueMs: number;
  paidOnMs?: number;
  method?: PayMethod;
}

/** Payments recorded for a student in a given month. */
export abstract class PaymentRepository {
  abstract readonly payments: Signal<readonly Payment[]>;
  abstract getAll(): readonly Payment[];
  abstract forMonth(month: string): readonly Payment[];
  abstract get(studentId: string, month: string): Payment | undefined;
  abstract upsert(input: PaymentUpsert): Payment;
  abstract reset(): void;
}
