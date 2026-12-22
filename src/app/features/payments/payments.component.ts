import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  LucideHandCoins,
  LucideMessageCircle,
  LucideTrash2,
  LucideWallet,
  LucideX,
} from '@lucide/angular';

import { PAY_STATUS_META } from '../../core/data/labels.data';
import { PAY_METHODS, methodLabel, studentName, teacherName } from '../../core/data/tutor-mock.data';
import type { PayMethod, Payment, PaymentStatus, Student } from '../../core/models/tutor.model';
import { PaymentRepository } from '../../core/repositories/payment.repository';
import { StudentRepository } from '../../core/repositories/student.repository';
import { ClockService } from '../../core/services/clock.service';
import { I18nService } from '../../core/services/i18n.service';
import { NoticeService } from '../../core/services/notice.service';
import { SettingsService } from '../../core/services/settings.service';
import { feeReminderText, initials, openWhatsApp } from '../../core/utils/contact.util';
import { dayKey, monthKeyOf, uaeTime } from '../../core/utils/format.util';
import { DialogComponent } from '../../shared/components/dialog/dialog.component';

interface BillRow {
  bill: Payment;
  student: Student;
  name: string;
  balance: number;
}

type StatusFilter = 'all' | 'unpaid' | PaymentStatus;

@Component({
  selector: 'app-payments',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    DialogComponent,
    LucideHandCoins,
    LucideMessageCircle,
    LucideTrash2,
    LucideWallet,
    LucideX,
  ],
  templateUrl: './payments.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentsComponent {
  protected readonly i18n = inject(I18nService);
  private readonly paymentRepo = inject(PaymentRepository);
  private readonly studentRepo = inject(StudentRepository);
  private readonly settings = inject(SettingsService);
  private readonly notice = inject(NoticeService);
  private readonly clock = inject(ClockService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  /** `?student=<id>`: only this student, all months. */
  readonly student = input<string>();

  protected readonly initials = initials;
  protected readonly statusMeta = PAY_STATUS_META;
  protected readonly methods = PAY_METHODS;
  protected readonly statusFilters: { id: StatusFilter; ar: string; en: string }[] = [
    { id: 'all', ar: 'كل الحالات', en: 'Any status' },
    { id: 'unpaid', ar: 'غير مكتمل السداد', en: 'Not fully paid' },
    { id: 'overdue', ...PAY_STATUS_META.overdue },
    { id: 'paid', ...PAY_STATUS_META.paid },
  ];

  /** null: not chosen yet, so follow the current month (or all months for one student). */
  private readonly chosenMonth = signal<string | null>(null);
  protected readonly month = computed(
    () => this.chosenMonth() ?? (this.student() ? 'all' : monthKeyOf(this.clock.minute())),
  );
  protected readonly status = signal<StatusFilter>('all');

  protected readonly months = computed(() =>
    [...new Set([monthKeyOf(this.clock.minute()), ...this.paymentRepo.bills().map((b) => b.month)])]
      .sort()
      .reverse(),
  );

  protected readonly filteredStudentName = computed(() => {
    const id = this.student();
    const s = id ? this.studentRepo.students().find((x) => x.id === id) : undefined;
    return s ? studentName(s, this.i18n.lang()) : null;
  });

  /** Rows of the chosen month and student, before the status filter: the totals use these. */
  private readonly scopeRows = computed((): BillRow[] => {
    const byId = new Map(this.studentRepo.students().map((s) => [s.id, s]));
    const month = this.month();
    const studentId = this.student();
    return this.paymentRepo
      .bills()
      .filter(
        (b) =>
          (month === 'all' || b.month === month) && (!studentId || b.studentId === studentId),
      )
      .flatMap((bill): BillRow[] => {
        const student = byId.get(bill.studentId);
        return student
          ? [
              {
                bill,
                student,
                name: studentName(student, this.i18n.lang()),
                balance: Math.max(0, bill.amount - bill.paid),
              },
            ]
          : [];
      })
      .sort((a, b) => b.bill.month.localeCompare(a.bill.month) || b.balance - a.balance);
  });

  protected readonly rows = computed(() => {
    const status = this.status();
    return this.scopeRows().filter(
      ({ bill }) =>
        status === 'all' || (status === 'unpaid' ? bill.status !== 'paid' : bill.status === status),
    );
  });

  protected readonly totals = computed(() => {
    const rows = this.scopeRows();
    const sum = (f: (r: BillRow) => number) => rows.reduce((acc, r) => acc + f(r), 0);
    return {
      billed: sum((r) => r.bill.amount),
      collected: sum((r) => r.bill.paid),
      outstanding: sum((r) => r.balance),
      overdue: rows.filter((r) => r.bill.status === 'overdue').length,
    };
  });

  protected readonly history = computed(() => {
    const byId = new Map(this.studentRepo.students().map((s) => [s.id, s]));
    const month = this.month();
    const studentId = this.student();
    return this.paymentRepo
      .records()
      .filter(
        (r) =>
          byId.has(r.studentId) &&
          (month === 'all' || r.month === month) &&
          (!studentId || r.studentId === studentId),
      )
      .map((r) => ({ ...r, name: studentName(byId.get(r.studentId)!, this.i18n.lang()) }))
      .sort((a, b) => b.paidOnMs - a.paidOnMs);
  });

  // ── Record payment dialog ─────────────────────────────────────────
  protected readonly paying = signal<BillRow | null>(null);
  protected readonly deleting = signal<string | null>(null);
  protected readonly submitted = signal(false);
  protected readonly form = this.fb.nonNullable.group({
    amount: [0, [Validators.required, Validators.min(1), Validators.max(1_000_000)]],
    method: ['instapay' as PayMethod, Validators.required],
    date: ['', Validators.required],
  });

  protected setMonth(value: string): void {
    this.chosenMonth.set(value);
  }

  protected setStatus(value: string): void {
    this.status.set(value as StatusFilter);
  }

  protected clearStudent(): void {
    void this.router.navigate(['/payments']);
  }

  protected openPay(row: BillRow): void {
    this.submitted.set(false);
    this.form.reset({ amount: row.balance, method: 'instapay', date: dayKey(Date.now()) });
    this.paying.set(row);
  }

  protected submitPayment(): void {
    const row = this.paying();
    this.submitted.set(true);
    if (!row || this.form.invalid) return;
    const { amount, method, date } = this.form.getRawValue();
    const [y, m, d] = date.split('-').map(Number);
    this.paymentRepo.record({
      studentId: row.student.id,
      month: row.bill.month,
      amount: Math.round(amount),
      method,
      paidOnMs: uaeTime(y!, m! - 1, d!, 12),
    });
    this.paying.set(null);
    this.notice.show(
      this.i18n.t(`تم تسجيل دفعة ${row.name}`, `Payment from ${row.name} recorded`),
      this.i18n.money(amount),
    );
  }

  protected confirmDelete(): void {
    const id = this.deleting();
    if (id) this.paymentRepo.remove(id);
    this.deleting.set(null);
  }

  protected remind(row: BillRow): void {
    const lang = this.i18n.lang();
    openWhatsApp(
      row.student.parent.phone,
      feeReminderText(
        {
          parent: this.i18n.d(row.student.parent.name),
          student: row.name,
          month: this.i18n.month(row.bill.month),
          balance: this.i18n.money(row.balance),
          teacher: teacherName(this.settings.settings(), lang),
        },
        lang,
      ),
    );
  }

  protected methodName(id: string): string {
    return methodLabel(id, this.i18n.lang());
  }
}
