import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  LucideCalendarClock,
  LucideChevronLeft,
  LucideSearch,
  LucideUserPlus,
  LucideUsers,
  LucideX,
} from '@lucide/angular';
import { map } from 'rxjs';

import {
  CURRENT_MONTH,
  gradeLabel,
  latestScore,
  studentName,
  subjectName,
  teachLangLabel,
  teachLangOf,
  todayStart,
} from '../../core/data/tutor-mock.data';
import {
  GRADES,
  SUBJECTS,
  SUBJECT_IDS,
  TEACH_LANGS,
  type PaymentStatus,
  type Student,
  type SubjectId,
  type TeachLang,
} from '../../core/models/tutor.model';
import { monthPayments } from '../../core/data/payments.util';
import { LessonRepository } from '../../core/repositories/lesson.repository';
import { PaymentRepository } from '../../core/repositories/payment.repository';
import { SettingsRepository } from '../../core/repositories/settings.repository';
import { StudentRepository } from '../../core/repositories/student.repository';
import { I18nService } from '../../core/services/i18n.service';
import { zoned } from '../../core/utils/format.util';
import { StudentFormDialogComponent } from './components/student-form-dialog/student-form-dialog.component';

const PAY_STATUS_META: Record<PaymentStatus, { ar: string; en: string; dot: string }> = {
  paid: { ar: 'مدفوع', en: 'Paid', dot: 'bg-success' },
  partial: { ar: 'مدفوع جزئيًا', en: 'Partly paid', dot: 'bg-warning' },
  overdue: { ar: 'متأخر', en: 'Overdue', dot: 'bg-destructive' },
  pending: { ar: 'مستحق قريبًا', en: 'Due soon', dot: 'bg-muted-foreground' },
};

@Component({
  selector: 'app-students',
  imports: [
    RouterLink,
    StudentFormDialogComponent,
    LucideSearch,
    LucideUserPlus,
    LucideUsers,
    LucideX,
    LucideChevronLeft,
    LucideCalendarClock,
  ],
  templateUrl: './students.component.html',
  styleUrl: './students.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudentsComponent {
  private readonly studentRepo = inject(StudentRepository);
  private readonly lessonRepo = inject(LessonRepository);
  private readonly paymentRepo = inject(PaymentRepository);
  private readonly settingsRepo = inject(SettingsRepository);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly i18n = inject(I18nService);

  /** `?add=1` (from the dashboard) opens the form straight away. */
  protected readonly addDialogOpen = signal(this.route.snapshot.queryParamMap.has('add'));

  protected readonly grades = GRADES;
  protected readonly teachLangs = TEACH_LANGS;
  protected readonly subjectIds = SUBJECT_IDS;
  protected readonly subjectsMeta = SUBJECTS;

  private readonly queryParams = toSignal(
    this.route.queryParamMap.pipe(
      map((params) => ({
        q: params.get('q') ?? '',
        grade: params.get('grade') ?? '',
        subject: (params.get('subject') as SubjectId | null) ?? '',
        teach: (params.get('teach') as TeachLang | null) ?? '',
      })),
    ),
    { initialValue: { q: '', grade: '', subject: '', teach: '' } },
  );

  protected readonly searchQuery = computed(() => this.queryParams().q);
  protected readonly selectedGrade = computed(() => this.queryParams().grade);
  protected readonly selectedSubject = computed(() => {
    const s = this.queryParams().subject;
    return (SUBJECT_IDS as readonly string[]).includes(s) ? (s as SubjectId) : '';
  });
  protected readonly selectedTeachLang = computed(() => {
    const t = this.queryParams().teach;
    return TEACH_LANGS.some((l) => l.id === t) ? (t as TeachLang) : '';
  });

  protected readonly allStudents = this.studentRepo.students;

  protected readonly filteredStudents = computed(() => {
    const all = this.allStudents();
    const q = this.searchQuery().trim().toLowerCase();
    const grade = this.selectedGrade();
    const subject = this.selectedSubject();
    const teach = this.selectedTeachLang();

    const matches = (value: string) =>
      value.toLowerCase().includes(q) || this.i18n.d(value).toLowerCase().includes(q);

    return all.filter(
      (s) =>
        (!q ||
          matches(s.name) ||
          (s.nameEn ?? '').toLowerCase().includes(q) ||
          matches(s.school) ||
          matches(s.parent.name)) &&
        (!grade || String(s.grade) === grade) &&
        (!subject || s.subjects.includes(subject)) &&
        (!teach ||
          teachLangOf(s) === teach ||
          (teach !== 'both' && teachLangOf(s) === 'both')),
    );
  });

  protected readonly hasFilters = computed(() =>
    Boolean(
      this.searchQuery().trim() ||
        this.selectedGrade() ||
        this.selectedSubject() ||
        this.selectedTeachLang(),
    ),
  );

  private readonly upcomingLessonsList = computed(() =>
    this.lessonRepo.getLessons(todayStart(), todayStart() + 8 * 86_400_000).filter(
      (l) => l.status === 'upcoming' || l.status === 'live',
    ),
  );

  private readonly currentMonthPayments = computed(() =>
    monthPayments(
      this.allStudents(),
      this.paymentRepo.getAll(),
      CURRENT_MONTH,
      this.settingsRepo.settings(),
    ),
  );

  protected setSearch(value: string): void {
    this.updateQuery({ q: value || null });
  }

  protected setGrade(value: string): void {
    this.updateQuery({ grade: value === 'all' ? null : value });
  }

  protected setTeachLang(value: string): void {
    this.updateQuery({ teach: value === 'all' ? null : value });
  }

  protected setSubject(subject: SubjectId | null): void {
    this.updateQuery({ subject });
  }

  protected clearFilters(): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
      replaceUrl: true,
    });
  }

  protected openAddDialog(): void {
    this.addDialogOpen.set(true);
  }

  protected closeAddDialog(): void {
    this.addDialogOpen.set(false);
    if (this.route.snapshot.queryParamMap.has('add')) this.updateQuery({ add: null });
  }

  protected onStudentCreated(student: Student): void {
    void this.router.navigate(['/students', student.id]);
  }

  protected getStudentName(s: Student): string {
    return studentName(s, this.i18n.lang());
  }

  protected getStudentSubtitle(s: Student): string {
    const lang = this.i18n.lang();
    return `${gradeLabel(s.grade, lang)} · ${this.i18n.d(s.curriculum)} · ${teachLangLabel(teachLangOf(s), lang)}`;
  }

  protected getSubjectLabel(id: SubjectId): string {
    return subjectName(id, this.i18n.lang());
  }

  protected getLatestScore(s: Student): number {
    return latestScore(s);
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

  protected getNextLessonLabel(studentId: string): string {
    const next = this.upcomingLessonsList().find((l) => l.studentId === studentId);
    if (!next) return this.i18n.t('لا دروس قريبة', 'No lessons soon');
    const dow = zoned(next.start, 'uae').getUTCDay();
    return `${this.i18n.day(dow)} ${this.i18n.time(next.start)}`;
  }

  protected getPaymentStatus(studentId: string): PaymentStatus | null {
    return this.currentMonthPayments().find((p) => p.studentId === studentId)?.status ?? null;
  }

  protected getPaymentStatusLabel(status: PaymentStatus): string {
    return PAY_STATUS_META[status][this.i18n.lang()];
  }

  protected getPaymentStatusDot(status: PaymentStatus): string {
    return PAY_STATUS_META[status].dot;
  }

  private updateQuery(patch: Record<string, string | null>): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: patch,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
