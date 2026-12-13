import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  LucideBookOpenCheck,
  LucideCalendarDays,
  LucideChevronRight,
  LucideClipboardList,
  LucideLanguages,
  LucideMessageCircle,
  LucideNotebookPen,
  LucidePencil,
  LucidePhone,
  LucideStar,
  LucideTarget,
  LucideThumbsUp,
  LucideTrash2,
  LucideWallet,
} from '@lucide/angular';

import {
  CURRENT_MONTH,
  gradeLabel,
  homeworkCounts,
  homeworkForStudent,
  latestScore,
  methodLabel,
  notesForStudent,
  studentName,
  subjectName,
  teachLangLabel,
  teachLangOf,
} from '../../../../core/data/tutor-mock.data';
import {
  PROGRESS_MONTH_INDEXES,
  SUBJECTS,
  type HomeworkStatus,
  type PaymentStatus,
  type Student,
  type SubjectId,
} from '../../../../core/models/tutor.model';
import { availableMonths, derivedPayment } from '../../../../core/data/payments.util';
import { PaymentRepository } from '../../../../core/repositories/payment.repository';
import { SettingsRepository } from '../../../../core/repositories/settings.repository';
import { StudentRepository } from '../../../../core/repositories/student.repository';
import { I18nService } from '../../../../core/services/i18n.service';
import { NoticeService } from '../../../../core/services/notice.service';
import { monthName, timeOfDay } from '../../../../core/utils/format.util';
import { StudentFormDialogComponent } from '../student-form-dialog/student-form-dialog.component';

type ProfileTab = 'notes' | 'homework' | 'payments';

const HW_STATUS_META: Record<HomeworkStatus, { ar: string; en: string; dot: string }> = {
  pending: { ar: 'لم يحن موعده', en: 'Not due yet', dot: 'bg-muted-foreground' },
  review: { ar: 'بانتظار التقييم', en: 'To mark', dot: 'bg-warning animate-pulse' },
  complete: { ar: 'حلّ كامل', en: 'Solved', dot: 'bg-success' },
  partial: { ar: 'حلّ ناقص', en: 'Partly solved', dot: 'bg-warning' },
  none: { ar: 'لم يُحل', en: 'Not solved', dot: 'bg-destructive' },
};

const PAY_STATUS_META: Record<PaymentStatus, { ar: string; en: string; dot: string }> = {
  paid: { ar: 'مدفوع', en: 'Paid', dot: 'bg-success' },
  partial: { ar: 'مدفوع جزئيًا', en: 'Partly paid', dot: 'bg-warning' },
  overdue: { ar: 'متأخر', en: 'Overdue', dot: 'bg-destructive' },
  pending: { ar: 'مستحق قريبًا', en: 'Due soon', dot: 'bg-muted-foreground' },
};

@Component({
  selector: 'app-student-details',
  imports: [
    RouterLink,
    StudentFormDialogComponent,
    LucideChevronRight,
    LucideClipboardList,
    LucideLanguages,
    LucideMessageCircle,
    LucidePencil,
    LucideTrash2,
    LucidePhone,
    LucideTarget,
    LucideThumbsUp,
    LucideNotebookPen,
    LucideBookOpenCheck,
    LucideWallet,
    LucideStar,
    LucideCalendarDays,
  ],
  templateUrl: './student-details.component.html',
  styleUrl: './student-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudentDetailsComponent {
  private readonly studentRepo = inject(StudentRepository);
  private readonly paymentRepo = inject(PaymentRepository);
  private readonly settingsRepo = inject(SettingsRepository);
  private readonly router = inject(Router);
  private readonly noticeService = inject(NoticeService);
  protected readonly i18n = inject(I18nService);

  readonly studentId = input.required<string>();

  protected readonly activeTab = signal<ProfileTab>('notes');
  protected readonly editDialogOpen = signal(false);
  protected readonly deleteConfirmOpen = signal(false);

  protected readonly subjectsMeta = SUBJECTS;
  protected readonly starIndexes = [0, 1, 2, 3, 4] as const;
  protected readonly hwSummaryKeys = ['complete', 'partial', 'none', 'review'] as const;

  protected readonly student = computed(() => {
    this.studentRepo.students();
    return this.studentRepo.getById(this.studentId());
  });

  protected readonly displayName = computed(() => {
    const s = this.student();
    return s ? studentName(s, this.i18n.lang()) : '';
  });

  protected readonly notes = computed(() => {
    const s = this.student();
    return s ? notesForStudent(s, this.i18n.lang()) : [];
  });

  protected readonly homework = computed(() => {
    const s = this.student();
    return s ? homeworkForStudent(s, this.i18n.lang()) : [];
  });

  protected readonly hwCounts = computed(() => homeworkCounts(this.homework()));

  protected readonly payments = computed(() => {
    const s = this.student();
    if (!s) return [];
    const stored = this.paymentRepo.getAll().filter((p) => p.studentId === s.id);
    return availableMonths(stored, CURRENT_MONTH)
      .slice(0, 3)
      .map(
        (month) =>
          stored.find((p) => p.month === month) ??
          derivedPayment(s, month, this.settingsRepo.settings()),
      );
  });

  protected readonly progressBars = computed(() => {
    const s = this.student();
    if (!s) return [];
    const lang = this.i18n.lang();
    return PROGRESS_MONTH_INDEXES.map((m, idx) => ({
      label: lang === 'en' ? monthName(m, 'en').slice(0, 3) : monthName(m, 'ar'),
      score: s.progress[idx] ?? 0,
    })).filter((item) => item.score > 0);
  });

  protected readonly hasScores = computed(() => this.progressBars().length > 0);

  protected readonly scoreDelta = computed(() => {
    const s = this.student();
    if (!s) return 0;
    const scored = s.progress.filter((v) => v > 0);
    const last = latestScore(s);
    const prev = scored[scored.length - 2] ?? last;
    return last - prev;
  });

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.deleteConfirmOpen.set(false);
  }

  protected setTab(tab: ProfileTab): void {
    this.activeTab.set(tab);
  }

  protected openEditDialog(): void {
    this.editDialogOpen.set(true);
  }

  protected closeEditDialog(): void {
    this.editDialogOpen.set(false);
  }

  protected openDeleteConfirm(): void {
    this.deleteConfirmOpen.set(true);
  }

  protected closeDeleteConfirm(): void {
    this.deleteConfirmOpen.set(false);
  }

  protected confirmDelete(student: Student): void {
    const name = this.displayName();
    this.deleteConfirmOpen.set(false);
    if (this.studentRepo.delete(student.id)) {
      this.noticeService.show(
        this.i18n.t(`تم حذف ملف ${name}`, `${name}'s profile removed`),
      );
      void this.router.navigate(['/students']);
    }
  }

  protected messageParent(student: Student): void {
    const parentName = this.i18n.d(student.parent.name);
    this.noticeService.show(
      this.i18n.t(
        `تم فتح محادثة مع ${student.parent.name}`,
        `Chat opened with ${parentName}`,
      ),
      this.i18n.t('واتساب — نموذج تجريبي', 'WhatsApp — prototype'),
    );
  }

  protected getInitials(name: string): string {
    const words = name
      .replace(/^(أ\.|Ms\.|Mr\.|Dr\.)\s*/, '')
      .split(' ')
      .filter(Boolean);
    const first = words[0]?.[0] ?? '';
    const second = words[1]?.replace(/^(ال|Al\s?)/, '')[0] ?? '';
    return (first + second).toUpperCase();
  }

  protected getGradeLabel(grade: number): string {
    return gradeLabel(grade, this.i18n.lang());
  }

  protected getSubjectLabel(subject: SubjectId): string {
    return subjectName(subject, this.i18n.lang());
  }

  protected getTeachLangLabel(s: Student): string {
    return teachLangLabel(teachLangOf(s), this.i18n.lang());
  }

  protected getWeeklyLessonsSummary(s: Student): string {
    return s.slots
      .map(
        (sl) =>
          `${this.i18n.day(sl.day)} ${this.i18n.time(timeOfDay(sl.hour, sl.minute))}`,
      )
      .join(' · ');
  }

  protected getHwStatusLabel(status: HomeworkStatus): string {
    return HW_STATUS_META[status][this.i18n.lang()];
  }

  protected getHwStatusDot(status: HomeworkStatus): string {
    return HW_STATUS_META[status].dot;
  }

  protected getPayStatusLabel(status: PaymentStatus): string {
    return PAY_STATUS_META[status][this.i18n.lang()];
  }

  protected getPayStatusDot(status: PaymentStatus): string {
    return PAY_STATUS_META[status].dot;
  }

  protected getPayMethodLabel(method: string): string {
    return methodLabel(method, this.i18n.lang());
  }
}
