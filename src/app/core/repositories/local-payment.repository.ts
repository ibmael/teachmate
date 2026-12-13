import { Injectable, inject, signal } from '@angular/core';

import { DEFAULT_SETTINGS, INITIAL_STUDENTS, buildPayments } from '../data/tutor-mock.data';
import { paymentStatusOf } from '../data/payments.util';
import type { Payment } from '../models/tutor.model';
import { StorageService } from '../storage/storage.service';
import { PaymentRepository, type PaymentUpsert } from './payment.repository';

const KEY = 'payments';

/** Seeded with the sample tutor's last three months, then stored on the device. */
@Injectable()
export class LocalPaymentRepository extends PaymentRepository {
  private readonly storage = inject(StorageService);

  private readonly state = signal<readonly Payment[]>(
    this.storage.read<readonly Payment[]>(KEY, buildPayments(INITIAL_STUDENTS, DEFAULT_SETTINGS)),
  );

  override readonly payments = this.state.asReadonly();

  override getAll(): readonly Payment[] {
    return this.state();
  }

  override forMonth(month: string): readonly Payment[] {
    return this.state().filter((p) => p.month === month);
  }

  override get(studentId: string, month: string): Payment | undefined {
    return this.state().find((p) => p.studentId === studentId && p.month === month);
  }

  override upsert(input: PaymentUpsert): Payment {
    const payment: Payment = {
      ...input,
      status: paymentStatusOf(input.paid, input.amount, input.dueMs, Date.now()),
    };
    this.state.update((list) => [
      ...list.filter((p) => !(p.studentId === payment.studentId && p.month === payment.month)),
      payment,
    ]);
    this.persist();
    return payment;
  }

  override reset(): void {
    this.state.set(buildPayments(INITIAL_STUDENTS, DEFAULT_SETTINGS));
    this.persist();
  }

  private persist(): void {
    this.storage.write(KEY, this.state());
  }
}
