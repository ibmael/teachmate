import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideFileBarChart, LucideMessageCircle, LucidePrinter } from '@lucide/angular';

import { HW_STATUS_META, PAY_STATUS_META } from '../../core/data/labels.data';
import {
  gradeLabel,
  homeworkCounts,
  monthsBack,
  scoresByMonth,
  studentName,
  subjectName,
  teacherName,
} from '../../core/data/tutor-mock.data';
import { TEACHER_TITLE, type SubjectId } from '../../core/models/tutor.model';
import { PaymentRepository } from '../../core/repositories/payment.repository';
import { RecordsRepository } from '../../core/repositories/records.repository';
import { StudentRepository } from '../../core/repositories/student.repository';
import { ClockService } from '../../core/services/clock.service';
import { I18nService } from '../../core/services/i18n.service';
import { SettingsService } from '../../core/services/settings.service';
import { openWhatsApp } from '../../core/utils/contact.util';
import { monthKeyOf, monthStartMs, nextMonthKey } from '../../core/utils/format.util';

@Component({
  selector: 'app-reports',
  imports: [RouterLink, LucideFileBarChart, LucideMessageCircle, LucidePrinter],
  templateUrl: './reports.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportsComponent {
  protected readonly i18n = inject(I18nService);
  private readonly studentRepo = inject(StudentRepository);
  private readonly records = inject(RecordsRepository);
  private readonly paymentRepo = inject(PaymentRepository);
  protected readonly settings = inject(SettingsService);
  private readonly clock = inject(ClockService);

  protected readonly hwMeta = HW_STATUS_META;
  protected readonly payMeta = PAY_STATUS_META;
  protected readonly hwKeys = ['complete', 'partial', 'none', 'review'] as const;

  protected readonly students = computed(() =>
    this.studentRepo.students().map((s) => ({ id: s.id, name: studentName(s, this.i18n.lang()) })),
  );
  private readonly chosenStudent = signal('');
  protected readonly student = computed(() => {
    const all = this.studentRepo.students();
    return all.find((s) => s.id === this.chosenStudent()) ?? all[0];
  });

  protected readonly months = computed(() =>
    monthsBack(monthKeyOf(this.clock.minute()), 5).reverse(),
  );
  protected readonly month = signal(monthKeyOf(Date.now()));

  protected readonly teacher = computed(() =>
    teacherName(this.settings.settings(), this.i18n.lang()),
  );
  protected readonly teacherTitle = computed(() => TEACHER_TITLE[this.i18n.lang()]);

  protected readonly report = computed(() => {
    const s = this.student();
    if (!s) return null;
    const lang = this.i18n.lang();
    const month = this.month();
    const from = monthStartMs(month);
    const to = monthStartMs(nextMonthKey(month));

    const lessons = this.records.notes(s, lang, from, to).reverse();
    const held = lessons.filter((l) => !l.canceled);
    const homework = this.records.homework(s, lang).filter((h) => h.due >= from && h.due < to);
    const scores = scoresByMonth(s);
    const score = scores.get(month) ?? null;
    const previous = scores.get(monthsBack(month, 1)[0]!) ?? null;

    return {
      name: studentName(s, lang),
      grade: gradeLabel(s.grade, lang),
      held,
      canceled: lessons.length - held.length,
      attendance: lessons.length ? Math.round((held.length / lessons.length) * 100) : null,
      topics: [...new Set(held.map((l) => l.topic).filter(Boolean))].map((t) => this.i18n.d(t)),
      notes: held.filter((l) => l.text),
      homework: homeworkCounts(homework),
      homeworkTotal: homework.length,
      score,
      delta: score !== null && previous !== null ? score - previous : null,
      bill: this.paymentRepo.bills().find((b) => b.studentId === s.id && b.month === month),
      weakPoints: s.weakPoints.map((w) => this.i18n.d(w)),
      strengths: s.strengths.map((w) => this.i18n.d(w)),
    };
  });

  /** Follows the saved comment of the chosen student and month until it is typed over. */
  protected readonly comment = linkedSignal(() => {
    const s = this.student();
    return s ? this.records.comment(s.id, this.month()) : '';
  });

  protected setStudent(id: string): void {
    this.chosenStudent.set(id);
  }

  protected saveComment(): void {
    const s = this.student();
    if (s) this.records.saveComment(s.id, this.month(), this.comment().trim());
  }

  /** An empty box removes the score entered for this month. */
  protected saveScore(input: HTMLInputElement): void {
    const s = this.student();
    if (!s) return;
    const month = this.month();
    const { [month]: _old, ...rest } = s.scores ?? {};
    const raw = input.value.trim();
    const score = Math.min(100, Math.max(0, Math.round(Number(raw))));
    this.studentRepo.update(s.id, { scores: raw === '' ? rest : { ...rest, [month]: score } });
    input.value = `${this.report()?.score ?? ''}`;
  }

  protected subjectLabel(id: SubjectId): string {
    return subjectName(id, this.i18n.lang());
  }

  protected print(): void {
    window.print();
  }

  protected send(): void {
    const s = this.student();
    const r = this.report();
    if (!s || !r) return;
    const t = (ar: string, en: string) => this.i18n.t(ar, en);
    const parent = this.i18n.d(s.parent.name);
    const lines = [
      t(`السلام عليكم ${parent}،`, `Hello ${parent},`),
      t(
        `تقرير ${r.name} عن ${this.i18n.month(this.month())}:`,
        `${r.name}'s report for ${this.i18n.month(this.month())}:`,
      ),
      t(
        `• الدروس: ${r.held.length} تم، ${r.canceled} أُلغي`,
        `• Lessons: ${r.held.length} held, ${r.canceled} canceled`,
      ),
      r.score !== null && t(`• متوسط الدرجات: ${r.score}%`, `• Average score: ${r.score}%`),
      r.homeworkTotal > 0 &&
        t(
          `• الواجبات: ${r.homework.complete} حل كامل من ${r.homeworkTotal}`,
          `• Homework: ${r.homework.complete} of ${r.homeworkTotal} solved`,
        ),
      r.topics.length > 0 && t(`• الموضوعات: ${r.topics.join('، ')}`, `• Topics: ${r.topics.join(', ')}`),
      this.comment().trim(),
      this.teacher(),
    ];
    openWhatsApp(s.parent.phone, lines.filter(Boolean).join('\n'));
  }
}
