import type { Payment, PaymentRecord } from '../models/tutor.model';

/** Monthly bills (derived from lessons) and the ledger of money received. */
export abstract class PaymentRepository {
  /** One bill per student per month, oldest month first. Reactive inside computed(). */
  abstract bills(): readonly Payment[];
  abstract records(): readonly PaymentRecord[];
  abstract record(input: Omit<PaymentRecord, 'id'>): void;
  abstract remove(id: string): void;
}
