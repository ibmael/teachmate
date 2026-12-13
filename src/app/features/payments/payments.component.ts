import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  LucideBanknote,
  LucideCalendarDays,
  LucideChevronLeft,
  LucideChevronRight,
  LucideCircleAlert,
  LucideCircleCheck,
  LucideClock,
  LucideHandCoins,
  LucideWallet,
} from '@lucide/angular';

import { balanceOf, monthPayments, shiftMonthKey } from '../../core/data/payments.util';
import { CURRENT_MONTH, gradeLabel, methodLabel, studentName } from '../../core/data/tutor-mock.data';
import type { Payment, PaymentStatus } from '../../core/models/tutor.model';
import { PaymentRepository } from '../../core/repositories/payment.repository';
import { SettingsRepository } from '../../core/repositories/settings.repository';
import { StudentRepository } from '../../core/repositories/student.repository';
import { I18nService } from '../../core/services/i18n.service';
import { NoticeService } from '../../core/services/notice.service';
import { initialsOf } from '../../core/utils/name.util';
import {
  PaymentDialogComponent,
  type PaymentSaveEvent,
} from './components/payment-dialog/payment-dialog.component';

const STATUS_META: Record<PaymentStatus, { ar: string; en: string; chip: string; dot: string }> = {
  paid: {
    ar: 'مدفوع',
    en: 'Paid',
    chip: 'bg-success-soft text-foreground',
    dot: 'bg-success',
  },
  partial: {
    ar: 'مدفوع جزئيًا',
    en: 'Partly paid',
    chip: 'bg-warning-soft text-foreground',
    dot: 'bg-warning',
  },
  overdue: {
    ar: 'متأخر',
    en: 'Overdue',
    chip: 'bg-destructive-soft text-foreground',
    dot: 'bg-destructive',
  },
  pending: {
    ar: 'مستحق',
    en: 'Due',
    chip: 'bg-muted text-foreground',
    dot: 'bg-muted-foreground',
  },
};

const FILTERS: (PaymentStatus | 'all')[] = ['all', 'paid', 'partial', 'overdue', 'pending'];

@Component({
  selector: 'app-payments',
  imports: [
    PaymentDialogComponent,
    LucideBanknote,
    LucideCalendarDays,
    LucideChevronLeft,
    LucideChevronRight,
    LucideCircleAlert,
    LucideCircleCheck,
    LucideClock,
    LucideHandCoins,
    LucideWallet,
  ],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentsComponent {
  private readonly studentRepo = inject(StudentRepository);
  private readonly paymentRepo = inject(PaymentRepository);
  private readonly settingsRepo = inject(SettingsRepository);
  private readonly notice = inject(NoticeService);
  protected readonly i18n = inject(I18nService);

  protected readonly month = signal(CURRENT_MONTH);
  protected readonly filter = signal<PaymentStatus | 'all'>('all');
  protected readonly dialogPayment = signal<Payment | null>(null);

  protected readonly filters = FILTERS;
  protected readonly statusMeta = STATUS_META;

  private readonly students = computed(() => this.studentRepo.students());
  private readonly studentMap = computed(
    () => new Map(this.students().map((student) => [student.id, student])),
  );

  /** A stored row where one exists, otherwise what the student's own rate implies. */
  protected readonly rows = computed(() =>
    monthPayments(
      this.students(),
      this.paymentRepo.payments(),
      this.month(),
      this.settingsRepo.settings(),
    ),
  );

  protected readonly filtered = computed(() => {
    const filter = this.filter();
    return filter === 'all' ? this.rows() : this.rows().filter((row) => row.status === filter);
  });

  protected readonly counts = computed(() => {
    const rows = this.rows();
    const counts: Record<PaymentStatus | 'all', number> = {
      all: rows.length,
      paid: 0,
      partial: 0,
      overdue: 0,
      pending: 0,
    };
    for (const row of rows) counts[row.status]++;
    return counts;
  });

  protected readonly totals = computed(() => {
    const rows = this.rows();
    const billed = rows.reduce((n, row) => n + row.amount, 0);
    const collected = rows.reduce((n, row) => n + row.paid, 0);
    const outstanding = rows.reduce((n, row) => n + balanceOf(row), 0);
    return {
      billed,
      collected,
      outstanding,
      rate: billed > 0 ? Math.round((collected / billed) * 100) : 0,
    };
  });

  protected readonly monthLabel = computed(() => this.i18n.month(this.month()));
  protected readonly isCurrentMonth = computed(() => this.month() === CURRENT_MONTH);
  protected readonly dialogLabel = computed(() => {
    const payment = this.dialogPayment();
    return payment ? this.labelOf(payment.studentId) : '';
  });

  protected shiftMonth(delta: number): void {
    this.month.set(shiftMonthKey(this.month(), delta));
    this.filter.set('all');
  }

  protected goToCurrentMonth(): void {
    this.month.set(CURRENT_MONTH);
    this.filter.set('all');
  }

  protected setFilter(filter: PaymentStatus | 'all'): void {
    this.filter.set(filter);
  }

  protected labelOf(studentId: string): string {
    const student = this.studentMap().get(studentId);
    return student ? studentName(student, this.i18n.lang()) : studentId;
  }

  protected initialsOf(studentId: string): string {
    return initialsOf(this.labelOf(studentId));
  }

  protected gradeOf(studentId: string): string {
    const student = this.studentMap().get(studentId);
    return student ? gradeLabel(student.grade, this.i18n.lang()) : '';
  }

  protected balanceOf(payment: Payment): number {
    return balanceOf(payment);
  }

  protected methodOf(payment: Payment): string {
    return payment.method ? methodLabel(payment.method, this.i18n.lang()) : '—';
  }

  protected paidOnOf(payment: Payment): string {
    return payment.paidOnMs ? this.i18n.date(payment.paidOnMs, true) : '—';
  }

  protected statusLabel(status: PaymentStatus): string {
    return this.i18n.lang() === 'en' ? STATUS_META[status].en : STATUS_META[status].ar;
  }

  protected filterLabel(filter: PaymentStatus | 'all'): string {
    return filter === 'all' ? this.i18n.t('الكل', 'All') : this.statusLabel(filter);
  }

  protected openDialog(payment: Payment): void {
    this.dialogPayment.set(payment);
  }

  protected closeDialog(): void {
    this.dialogPayment.set(null);
  }

  protected onSaved(event: PaymentSaveEvent): void {
    const row = this.dialogPayment();
    if (!row) return;
    const paid = Math.min(row.amount, row.paid + event.amount);
    this.paymentRepo.upsert({
      ...row,
      paid,
      method: event.method,
      paidOnMs: event.paidOnMs,
    });
    this.dialogPayment.set(null);
    this.notice.show(
      this.i18n.t('تم تسجيل الدفعة', 'Payment recorded'),
      `${this.labelOf(row.studentId)} — ${this.i18n.money(event.amount)}`,
    );
  }
}
