import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  LucideAlarmClock,
  LucideArrowUpRight,
  LucideAtom,
  LucideBellRing,
  LucideCalendarCheck2,
  LucideCalendarDays,
  LucideCalendarPlus,
  LucideChevronLeft,
  LucideDna,
  LucideDynamicIcon,
  LucideFileBarChart,
  LucideFlaskConical,
  LucideHandCoins,
  LucideLibrary,
  LucideMicroscope,
  LucideMountain,
  LucideSparkles,
  LucideTrendingUp,
  LucideUserPlus,
  LucideUserRoundSearch,
  LucideWallet,
  type LucideIconData,
} from '@lucide/angular';

import {
  CURRENT_MONTH,
  latestScore,
  studentName,
  subjectName,
  teacherName,
  todayStart,
  unpaidBalances,
  weekStart,
} from '../../core/data/tutor-mock.data';
import {
  type Lesson,
  type LessonStatus,
  type PaymentStatus,
  type Student,
  type SubjectId,
  SUBJECTS,
} from '../../core/models/tutor.model';
import { monthPayments } from '../../core/data/payments.util';
import { initialsOf } from '../../core/utils/name.util';
import { LessonRepository } from '../../core/repositories/lesson.repository';
import { PaymentRepository } from '../../core/repositories/payment.repository';
import { SettingsRepository } from '../../core/repositories/settings.repository';
import { StudentRepository } from '../../core/repositories/student.repository';
import { ClockService } from '../../core/services/clock.service';
import { I18nService } from '../../core/services/i18n.service';
import { NoticeService } from '../../core/services/notice.service';

const SUBJECT_ICONS: Record<SubjectId, LucideIconData> = {
  science: LucideMicroscope.icon,
  chemistry: LucideFlaskConical.icon,
  physics: LucideAtom.icon,
  biology: LucideDna.icon,
  geology: LucideMountain.icon,
};

const LESSON_STATUS_META: Record<LessonStatus, { ar: string; en: string; dot: string }> = {
  done: { ar: 'تم', en: 'Done', dot: 'bg-success' },
  canceled: { ar: 'أُلغي', en: 'Canceled', dot: 'bg-destructive' },
  upcoming: { ar: 'قادم', en: 'Upcoming', dot: 'bg-muted-foreground' },
  live: { ar: 'جارٍ الآن', en: 'Live now', dot: 'bg-primary-foreground animate-pulse' },
};

@Component({
  selector: 'app-dashboard',
  imports: [
    LucideDynamicIcon,
    LucideAlarmClock,
    LucideArrowUpRight,
    LucideBellRing,
    LucideCalendarCheck2,
    LucideCalendarDays,
    LucideCalendarPlus,
    LucideChevronLeft,
    LucideFileBarChart,
    LucideHandCoins,
    LucideLibrary,
    LucideSparkles,
    LucideTrendingUp,
    LucideUserPlus,
    LucideUserRoundSearch,
    LucideWallet,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  protected readonly i18n = inject(I18nService);
  private readonly clock = inject(ClockService);
  private readonly lessonRepo = inject(LessonRepository);
  private readonly studentRepo = inject(StudentRepository);
  private readonly noticeService = inject(NoticeService);
  private readonly paymentRepo = inject(PaymentRepository);
  private readonly settingsRepo = inject(SettingsRepository);

  protected readonly nowRef = this.clock.now;
  protected readonly currentMonth = CURRENT_MONTH;

  private readonly studentMap = computed(
    () => new Map<string, Student>(this.studentRepo.students().map((s) => [s.id, s])),
  );

  protected readonly teacherDisplayName = computed(() =>
    teacherName(this.settingsRepo.settings(), this.i18n.lang()),
  );
  protected readonly teacherInitials = computed(() =>
    initialsOf(this.teacherDisplayName()),
  );

  protected readonly todayLessons = computed(() => {
    const start = todayStart(this.clock.now());
    return this.lessonRepo.getLessons(start, start + 86_400_000);
  });
  protected readonly upcomingList = computed(() => {
    const start = todayStart(this.clock.now());
    return this.lessonRepo
      .getLessons(start + 86_400_000, start + 8 * 86_400_000)
      .filter((l) => l.status === 'upcoming')
      .slice(0, 5);
  });
  protected readonly unpaidList = computed(() =>
    unpaidBalances(
      monthPayments(
        this.studentRepo.students(),
        this.paymentRepo.getAll(),
        CURRENT_MONTH,
        this.settingsRepo.settings(),
        this.clock.now(),
      ),
    ),
  );
  protected readonly followUpStudents = computed(() =>
    this.studentRepo.students().filter((s) => Boolean(s.followUp)),
  );

  protected readonly weekLessons = computed(() => {
    const ws = weekStart(this.clock.now());
    return this.lessonRepo.getLessons(ws, ws + 7 * 86_400_000);
  });

  protected readonly todayDoneCount = computed(
    () => this.todayLessons().filter((l) => l.status === 'done').length,
  );
  protected readonly weekDoneCount = computed(
    () => this.weekLessons().filter((l) => l.status === 'done').length,
  );
  protected readonly weekCanceledCount = computed(
    () => this.weekLessons().filter((l) => l.status === 'canceled').length,
  );
  protected readonly unpaidTotal = computed(() =>
    this.unpaidList().reduce((acc, p) => acc + p.balance, 0),
  );
  protected readonly averageProgress = computed(() => {
    const scored = this.studentRepo.students().map(latestScore).filter((v) => v > 0);
    if (!scored.length) return 0;
    return Math.round(scored.reduce((acc, v) => acc + v, 0) / scored.length);
  });

  protected readonly nextLesson = computed(() =>
    this.todayLessons().find((l) => l.status === 'upcoming' || l.status === 'live'),
  );
  protected readonly nextStudent = computed(() => {
    const next = this.nextLesson();
    return next ? this.studentMap().get(next.studentId) : undefined;
  });

  protected readonly countdownText = computed(() => {
    const next = this.nextLesson();
    if (!next) return '';
    const mins = Math.max(0, Math.ceil((next.start - this.clock.now()) / 60_000));
    if (mins === 0) return this.i18n.t('الآن', 'now');
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return this.i18n.t(
      `بعد ${h ? `${h} س ` : ''}${m} د`,
      `in ${h ? `${h}h ` : ''}${m}m`,
    );
  });

  protected getStudent(id: string): Student | undefined {
    return this.studentMap().get(id);
  }

  protected getStudentName(s: Student): string {
    return studentName(s, this.i18n.lang());
  }

  protected getSubjectName(subject: SubjectId): string {
    return subjectName(subject, this.i18n.lang());
  }

  protected getSubjectDot(subject: SubjectId): string {
    return SUBJECTS[subject].dot;
  }

  protected getSubjectIcon(subject: SubjectId): LucideIconData {
    return SUBJECT_ICONS[subject];
  }

  protected getLessonStatusLabel(status: LessonStatus): string {
    return LESSON_STATUS_META[status][this.i18n.lang()];
  }

  protected getLessonStatusDot(status: LessonStatus): string {
    return LESSON_STATUS_META[status].dot;
  }

  protected getLessonDayLabel(lesson: Lesson): string {
    return this.i18n.dayDate(lesson.start).split(/[ ,]/)[0] ?? '';
  }

  protected getPaymentStatusLabel(status: PaymentStatus, dueMs: number): string {
    if (status === 'pending') {
      return `${this.i18n.t('يستحق', 'due')} ${this.i18n.date(dueMs)}`;
    }
    if (status === 'partial') {
      return this.i18n.t('مدفوع جزئيًا', 'partly paid');
    }
    return this.i18n.t('متأخر', 'overdue');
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

  protected sendReminder(student: Student): void {
    const parentName = this.i18n.d(student.parent.name);
    this.noticeService.show(
      this.i18n.t(
        `تم إرسال تذكير إلى ${student.parent.name}`,
        `Reminder sent to ${parentName}`,
      ),
      this.i18n.t(
        `عبر واتساب من ${this.settingsRepo.settings().whatsapp} (نموذج تجريبي)`,
        `Via WhatsApp from ${this.settingsRepo.settings().whatsapp} (prototype)`,
      ),
    );
  }

  protected notifyUpcomingFeature(arTitle: string, enTitle: string): void {
    this.noticeService.show(
      this.i18n.t(`${arTitle} — قريبًا`, `${enTitle} — Coming soon`),
      this.i18n.t(
        'سيتم بناء هذه الميزة في الخطوات القادمة.',
        'This feature will be implemented in an upcoming step.',
      ),
    );
  }
}
