import { Injectable, computed, inject } from '@angular/core';

import { monthsBack, rateForMonth } from '../data/tutor-mock.data';
import type { Lesson, Payment, PaymentRecord, PaymentStatus, Student } from '../models/tutor.model';
import { ClockService } from '../services/clock.service';
import {
  groupBy,
  hashString,
  monthKeyOf,
  monthStartMs,
  newId,
  nextMonthKey,
  uaeTime,
} from '../utils/format.util';
import { anchorMs, createStore } from '../utils/store.util';
import { LessonRepository } from './lesson.repository';
import { PaymentRepository } from './payment.repository';
import { StudentRepository } from './student.repository';

const DUE_DAY = 25;

/** Share of the bill already paid when the sample data is created (default: all of it). */
const SAMPLE_PAID: Record<string, readonly [previous: number, current: number]> = {
  sultan: [1, 0],
  shamma: [1, 0.5],
  rashid: [0, 0],
  aisha: [1, 0],
  abdullah: [1, 0],
};

/** Payments kept in the browser. Bills are computed from the lessons that were not canceled. */
@Injectable()
export class MockPaymentRepository extends PaymentRepository {
  private readonly studentRepo = inject(StudentRepository);
  private readonly lessonRepo = inject(LessonRepository);
  private readonly clock = inject(ClockService);

  private readonly store = createStore<readonly PaymentRecord[]>(
    'ta-payments',
    () => this.sampleRecords(),
    Array.isArray,
  );

  private readonly billList = computed(() => this.buildBills());

  constructor() {
    super();
    // Keep the sample ledger fixed from the first visit on.
    this.store.update((r) => r);
  }

  override bills(): readonly Payment[] {
    return this.billList();
  }

  override records(): readonly PaymentRecord[] {
    return this.store.value();
  }

  override record(input: Omit<PaymentRecord, 'id'>): void {
    this.store.update((list) => [...list, { ...input, id: newId('pay') }]);
  }

  override remove(id: string): void {
    this.store.update((list) => list.filter((r) => r.id !== id));
  }

  private buildBills(): Payment[] {
    const now = this.clock.minute();
    const students = this.studentRepo.students();
    const byBill = groupBy(this.store.value(), (r) => `${r.studentId}|${r.month}`);
    const firstMonth = monthsBack(monthKeyOf(anchorMs()), 2)[0]!;
    const out: Payment[] = [];

    for (let month = firstMonth; month <= monthKeyOf(now); month = nextMonthKey(month)) {
      const lessons = this.billableLessons(month);
      for (const s of students) {
        const records = byBill.get(`${s.id}|${month}`) ?? [];
        const count = lessons.get(s.id)?.length ?? 0;
        if (!count && !records.length) continue;
        out.push(this.bill(s, month, count, records, now));
      }
    }
    return out;
  }

  private bill(
    s: Student,
    month: string,
    lessons: number,
    records: readonly PaymentRecord[],
    now: number,
  ): Payment {
    const rate = rateForMonth(s, month);
    const amount = lessons * rate;
    const paid = records.reduce((sum, r) => sum + r.amount, 0);
    const dueMs = monthStartMs(month) + (DUE_DAY - 1) * 86_400_000 + 12 * 3_600_000;
    const last = records.reduce<PaymentRecord | undefined>(
      (a, b) => (!a || b.paidOnMs >= a.paidOnMs ? b : a),
      undefined,
    );
    let status: PaymentStatus;
    if (paid >= amount) status = 'paid';
    else if (paid > 0) status = 'partial';
    else status = now > dueMs ? 'overdue' : 'pending';
    return {
      studentId: s.id,
      month,
      lessons,
      rate,
      amount,
      paid,
      status,
      dueMs,
      ...(last && { paidOnMs: last.paidOnMs, method: last.method }),
    };
  }

  private billableLessons(month: string): Map<string, Lesson[]> {
    return groupBy(
      this.lessonRepo
        .getLessons(monthStartMs(month), monthStartMs(nextMonthKey(month)))
        .filter((l) => l.status !== 'canceled'),
      (l) => l.studentId,
    );
  }

  private sampleRecords(): PaymentRecord[] {
    const anchor = anchorMs();
    const months = monthsBack(monthKeyOf(anchor), 2);
    return months.flatMap((month, mi) => {
      const lessons = this.billableLessons(month);
      return this.studentRepo.students().flatMap((s): PaymentRecord[] => {
        if (s.since) return [];
        const share = mi === 0 ? 1 : (SAMPLE_PAID[s.id]?.[mi - 1] ?? 1);
        const amount = Math.round((lessons.get(s.id)?.length ?? 0) * rateForMonth(s, month) * share);
        if (!amount) return [];
        const [y, m] = month.split('-').map(Number);
        const paidOn = uaeTime(y!, m! - 1, 14 + (hashString(s.id) % 8), 12);
        return [
          {
            id: `sample-${s.id}-${month}`,
            studentId: s.id,
            month,
            amount,
            method: hashString(s.id + month) % 2 ? 'vodafone' : 'instapay',
            paidOnMs: Math.min(paidOn, anchor),
          },
        ];
      });
    });
  }
}
