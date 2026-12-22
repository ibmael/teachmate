import {
  ChangeDetectionStrategy,
  Component,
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
  LucideFileBarChart,
  LucideLanguages,
  LucideMessageCircle,
  LucideNotebookPen,
  LucidePencil,
  LucidePhone,
  LucidePlus,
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
  latestScore,
  methodLabel,
  studentName,
  subjectName,
  teachLangLabel,
  teachLangOf,
  teacherName,
} from '../../../../core/data/tutor-mock.data';
import {
  PROGRESS_MONTH_INDEXES,
  SUBJECTS,
  type Homework,
  type HomeworkMark,
  type HomeworkStatus,
  type LessonNote,
  type PaymentStatus,
  type Student,
  type SubjectId,
} from '../../../../core/models/tutor.model';
import { availableMonths, derivedPayment, monthStart, nextMonthStart } from '../../../../core/data/payments.util';
import { LessonRepository } from '../../../../core/repositories/lesson.repository';
import { RecordsRepository } from '../../../../core/repositories/records.repository';
import { PaymentRepository } from '../../../../core/repositories/payment.repository';
import { SettingsRepository } from '../../../../core/repositories/settings.repository';
import { StudentRepository } from '../../../../core/repositories/student.repository';
import { I18nService } from '../../../../core/services/i18n.service';
import { NoticeService } from '../../../../core/services/notice.service';
import { openWhatsApp, parentReportText } from '../../../../core/utils/contact.util';
import { monthName, timeOfDay } from '../../../../core/utils/format.util';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { HomeworkDialogComponent } from '../../../../shared/components/homework-dialog/homework-dialog.component';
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
    DialogComponent,
    HomeworkDialogComponent,
    LucideFileBarChart,
    LucidePlus,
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
  private readonly lessonRepo = inject(LessonRepository);
  private readonly records = inject(RecordsRepository);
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
  protected readonly hwMarks: readonly HomeworkMark[] = ['complete', 'partial', 'none'];

  protected readonly editingNote = signal<LessonNote | null>(null);
  protected readonly noteText = signal('');
  protected readonly noteRating = signal(0);
  protected readonly addingHomework = signal(false);
  protected readonly deletingHomework = signal<Homework | null>(null);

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
    return s ? this.records.notesFor(s, this.i18n.lang()) : [];
  });

  protected readonly homework = computed(() => {
    const s = this.student();
    return s ? this.records.homeworkFor(s.id, this.i18n.lang()) : [];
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

  /** Opens the parent's WhatsApp chat; nothing is sent until the teacher sends it. */
  protected messageParent(student: Student): void {
    const parent = this.i18n.d(student.parent.name);
    openWhatsApp(
      student.parent.phone,
      this.i18n.t(`السلام عليكم ${parent}، `, `Hello ${parent}, `),
    );
  }

  protected sendReport(student: Student): void {
    const lang = this.i18n.lang();
    const lessons = this.lessonRepo
      .getLessons(monthStart(CURRENT_MONTH), nextMonthStart(CURRENT_MONTH))
      .filter((l) => l.studentId === student.id);
    const counts = this.hwCounts();
    openWhatsApp(
      student.parent.phone,
      parentReportText(
        {
          parent: this.i18n.d(student.parent.name),
          student: this.displayName(),
          month: this.i18n.month(CURRENT_MONTH),
          teacher: teacherName(this.settingsRepo.settings(), lang),
          lessonsDone: lessons.filter((l) => l.status === 'done').length,
          lessonsCanceled: lessons.filter((l) => l.status === 'canceled').length,
          score: latestScore(student),
          homeworkSolved: counts.complete,
          homeworkMarked: counts.complete + counts.partial + counts.none,
          lastNote: this.notes().find((n) => !n.canceled && n.text)?.text ?? '',
        },
        lang,
      ),
    );
  }

  protected openNote(note: LessonNote): void {
    this.noteText.set(note.text);
    this.noteRating.set(note.rating);
    this.editingNote.set(note);
  }

  protected saveNote(note: LessonNote): void {
    this.records.saveNote(note.id, this.noteText().trim(), this.noteRating());
    this.editingNote.set(null);
    this.noticeService.show(this.i18n.t('تم حفظ الملاحظة', 'Note saved'));
  }

  /** A second click on the same mark takes it back. */
  protected markHomework(homework: Homework, mark: HomeworkMark): void {
    this.records.markHomework(homework.id, homework.status === mark ? null : mark);
  }

  protected confirmDeleteHomework(homework: Homework): void {
    this.records.deleteHomework(homework.id);
    this.deletingHomework.set(null);
    this.noticeService.show(this.i18n.t('تم حذف الواجب', 'Homework deleted'));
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
