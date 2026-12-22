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

import { HW_STATUS_META, PAY_STATUS_META } from '../../../../core/data/labels.data';
import {
  gradeLabel,
  homeworkCounts,
  latestScore,
  methodLabel,
  monthsBack,
  scoresByMonth,
  studentName,
  subjectName,
  teachLangLabel,
  teachLangOf,
} from '../../../../core/data/tutor-mock.data';
import {
  SUBJECTS,
  type HomeworkMark,
  type HomeworkStatus,
  type LessonNote,
  type PaymentStatus,
  type Student,
  type SubjectId,
} from '../../../../core/models/tutor.model';
import { PaymentRepository } from '../../../../core/repositories/payment.repository';
import { RecordsRepository } from '../../../../core/repositories/records.repository';
import { StudentRepository } from '../../../../core/repositories/student.repository';
import { ClockService } from '../../../../core/services/clock.service';
import { I18nService } from '../../../../core/services/i18n.service';
import { NoticeService } from '../../../../core/services/notice.service';
import { initials, openWhatsApp } from '../../../../core/utils/contact.util';
import { monthKeyOf, monthName, uaeTime } from '../../../../core/utils/format.util';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { StudentFormDialogComponent } from '../student-form-dialog/student-form-dialog.component';

type ProfileTab = 'notes' | 'homework' | 'payments';

@Component({
  selector: 'app-student-details',
  imports: [
    RouterLink,
    DialogComponent,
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
  private readonly router = inject(Router);
  private readonly noticeService = inject(NoticeService);
  protected readonly i18n = inject(I18nService);

  private readonly paymentRepo = inject(PaymentRepository);
  private readonly records = inject(RecordsRepository);
  private readonly clock = inject(ClockService);

  readonly studentId = input.required<string>();

  protected readonly activeTab = signal<ProfileTab>('notes');
  protected readonly editDialogOpen = signal(false);
  protected readonly deleteConfirmOpen = signal(false);

  protected readonly subjectsMeta = SUBJECTS;
  protected readonly starIndexes = [0, 1, 2, 3, 4] as const;
  protected readonly hwMarks = ['complete', 'partial', 'none'] as const;

  /** The lesson whose note is being written. */
  protected readonly editingNoteId = signal<string | null>(null);
  protected readonly noteText = signal('');
  protected readonly noteRating = signal(4);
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
    return s ? this.records.notes(s, this.i18n.lang()) : [];
  });

  protected readonly homework = computed(() => {
    const s = this.student();
    return s ? this.records.homework(s, this.i18n.lang()) : [];
  });

  protected readonly hwCounts = computed(() => homeworkCounts(this.homework()));

  protected readonly payments = computed(() => {
    const s = this.student();
    if (!s) return [];
    return this.paymentRepo
      .bills()
      .filter((p) => p.studentId === s.id)
      .reverse();
  });

  protected readonly progressBars = computed(() => {
    const s = this.student();
    if (!s) return [];
    const lang = this.i18n.lang();
    const scores = scoresByMonth(s);
    return monthsBack(monthKeyOf(this.clock.minute()), 5)
      .map((key) => {
        const m = Number(key.slice(5)) - 1;
        return {
          label: lang === 'en' ? monthName(m, 'en').slice(0, 3) : monthName(m, 'ar'),
          score: scores.get(key) ?? 0,
        };
      })
      .filter((item) => item.score > 0);
  });

  protected readonly hasScores = computed(() => this.progressBars().length > 0);

  protected readonly scoreDelta = computed(() => {
    const s = this.student();
    if (!s) return 0;
    const scored = [...scoresByMonth(s)].sort(([a], [b]) => a.localeCompare(b));
    const last = latestScore(s);
    return last - (scored.at(-2)?.[1] ?? last);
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

  protected editNote(note: LessonNote): void {
    this.noteText.set(note.text);
    this.noteRating.set(note.rating || 4);
    this.editingNoteId.set(note.id);
  }

  protected saveNote(): void {
    const id = this.editingNoteId();
    const text = this.noteText().trim();
    if (!id || !text) return;
    this.records.saveNote(id, { text, rating: this.noteRating() });
    this.editingNoteId.set(null);
    this.noticeService.show(this.i18n.t('تم حفظ الملاحظة', 'Note saved'));
  }

  protected markHomework(id: string, mark: HomeworkMark): void {
    this.records.markHomework(id, mark);
  }

  protected messageParent(student: Student): void {
    const parent = this.i18n.d(student.parent.name);
    openWhatsApp(student.parent.phone, this.i18n.t(`السلام عليكم ${parent}، `, `Hello ${parent}, `));
  }

  protected readonly getInitials = initials;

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
          `${this.i18n.day(sl.day)} ${this.i18n.time(uaeTime(2026, 10, 1, sl.hour, sl.minute))}`,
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
