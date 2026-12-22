import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  LucideBanknote,
  LucideCalendarDays,
  LucideChevronLeft,
  LucideChevronRight,
  LucideCircleCheck,
  LucideClipboardList,
  LucideHandCoins,
  LucidePrinter,
  LucideTrendingUp,
} from '@lucide/angular';

import { monthPayments, monthStart, nextMonthStart, shiftMonthKey } from '../../core/data/payments.util';
import { buildMonthlyReport } from '../../core/data/reports.util';
import { CURRENT_MONTH, gradeLabel, studentName, subjectName } from '../../core/data/tutor-mock.data';
import { LessonRepository } from '../../core/repositories/lesson.repository';
import { PaymentRepository } from '../../core/repositories/payment.repository';
import { SettingsRepository } from '../../core/repositories/settings.repository';
import { StudentRepository } from '../../core/repositories/student.repository';
import { I18nService } from '../../core/services/i18n.service';

const TREND_MONTHS = 6;

@Component({
  selector: 'app-reports',
  imports: [
    LucideBanknote,
    LucideCalendarDays,
    LucideChevronLeft,
    LucideChevronRight,
    LucideCircleCheck,
    LucideClipboardList,
    LucideHandCoins,
    LucidePrinter,
    LucideTrendingUp,
  ],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportsComponent {
  private readonly studentRepo = inject(StudentRepository);
  private readonly lessonRepo = inject(LessonRepository);
  private readonly paymentRepo = inject(PaymentRepository);
  private readonly settingsRepo = inject(SettingsRepository);
  protected readonly i18n = inject(I18nService);

  protected readonly month = signal(CURRENT_MONTH);
  protected readonly isCurrentMonth = computed(() => this.month() === CURRENT_MONTH);

  private readonly students = computed(() => this.studentRepo.students());
  private readonly studentMap = computed(
    () => new Map(this.students().map((student) => [student.id, student])),
  );

  private rowsFor(month: string) {
    return monthPayments(
      this.students(),
      this.paymentRepo.payments(),
      month,
      this.settingsRepo.settings(),
    );
  }

  protected readonly report = computed(() =>
    buildMonthlyReport(
      this.month(),
      this.students(),
      this.rowsFor(this.month()),
      Date.now(),
      this.lessonRepo.getLessons(monthStart(this.month()), nextMonthStart(this.month())),
    ),
  );

  /** Six months ending on the selected one, so the bar heights share one scale. */
  protected readonly trend = computed(() => {
    const months = Array.from({ length: TREND_MONTHS }, (_, i) =>
      shiftMonthKey(this.month(), i - (TREND_MONTHS - 1)),
    );
    const rows = months.map((month) => {
      const payments = this.rowsFor(month);
      return {
        month,
        label: this.i18n.month(month),
        billed: payments.reduce((n, p) => n + p.amount, 0),
        collected: payments.reduce((n, p) => n + p.paid, 0),
      };
    });
    const max = Math.max(1, ...rows.map((row) => row.billed));
    return {
      max,
      rows: rows.map((row) => ({
        ...row,
        billedPct: Math.round((row.billed / max) * 100),
        collectedPct: Math.round((row.collected / max) * 100),
      })),
    };
  });

  protected readonly subjectRows = computed(() => {
    const rows = this.report().perSubject;
    const max = Math.max(1, ...rows.map((row) => row.lessons));
    return rows.map((row) => ({
      ...row,
      label: subjectName(row.subject, this.i18n.lang()),
      pct: Math.round((row.lessons / max) * 100),
    }));
  });

  protected readonly studentRows = computed(() => {
    const students = this.studentMap();
    return this.report().perStudent.map((row) => {
      const student = students.get(row.studentId);
      return {
        ...row,
        label: student ? studentName(student, this.i18n.lang()) : row.studentId,
        grade: student ? gradeLabel(student.grade, this.i18n.lang()) : '',
      };
    });
  });

  protected shiftMonth(delta: number): void {
    this.month.set(shiftMonthKey(this.month(), delta));
  }

  protected goToCurrentMonth(): void {
    this.month.set(CURRENT_MONTH);
  }

  protected print(): void {
    window.print();
  }
}
