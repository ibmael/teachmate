import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideAtom,
  LucideCalendarPlus,
  LucideCalendarX2,
  LucideCheck,
  LucideChevronLeft,
  LucideChevronRight,
  LucideClock,
  LucideDna,
  LucideDynamicIcon,
  LucideFlaskConical,
  LucideMicroscope,
  LucideMountain,
  LucideX,
  type LucideIconData,
} from '@lucide/angular';

import { studentName, weekStart } from '../../core/data/tutor-mock.data';
import { LessonRepository } from '../../core/repositories/lesson.repository';
import { StudentRepository } from '../../core/repositories/student.repository';
import { ClockService } from '../../core/services/clock.service';
import { I18nService } from '../../core/services/i18n.service';
import { NoticeService } from '../../core/services/notice.service';
import {
  SUBJECT_IDS,
  SUBJECTS,
  type Lesson,
  type SubjectId,
} from '../../core/models/tutor.model';
import {
  dayKey,
  dayName,
  dayShort,
  fmtHour,
  fmtTime,
  monthName,
  zoned,
} from '../../core/utils/format.util';
import { DialogComponent } from '../../shared/components/dialog/dialog.component';
import { LessonFormDialogComponent } from './components/lesson-form-dialog/lesson-form-dialog.component';

const DAY = 86_400_000;
/** Default visible hour range; grid auto-expands to fit earlier/later lessons. */
const START_H = 11;
const END_H = 22;
/** Pixels per hour in the time grid. */
export const ROW_H = 58;

/** Subject icons matching Lovable kit.tsx SUBJECT_ICONS. */
export const SUBJECT_ICONS: Record<SubjectId, LucideIconData> = {
  science: LucideMicroscope.icon,
  chemistry: LucideFlaskConical.icon,
  physics: LucideAtom.icon,
  biology: LucideDna.icon,
  geology: LucideMountain.icon,
};

@Component({
  selector: 'app-schedule',
  imports: [
    RouterLink,
    LucideDynamicIcon,
    LucideCalendarPlus,
    LucideCalendarX2,
    LucideChevronLeft,
    LucideChevronRight,
    LucideCheck,
    LucideX,
    LucideClock,
    DialogComponent,
    LessonFormDialogComponent,
  ],
  templateUrl: './schedule.component.html',
  styleUrl: './schedule.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScheduleComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly clock = inject(ClockService);
  private readonly lessonRepo = inject(LessonRepository);
  protected readonly studentRepo = inject(StudentRepository);
  private readonly notice = inject(NoticeService);

  // ── Constants exposed to template ─────────────────────────────────
  protected readonly ROW_H = ROW_H;
  protected readonly SUBJECT_IDS = SUBJECT_IDS;
  protected readonly SUBJECTS = SUBJECTS;
  protected readonly SUBJECT_ICONS = SUBJECT_ICONS;

  // ── Week navigation ───────────────────────────────────────────────
  /** Offset from the real current week (0 = this week, -1 = last week, +1 = next). */
  protected readonly weekOffset = signal(0);

  protected readonly weekStartMs = computed(() => {
    const realNow = this.clock.now();
    const ws = weekStart(realNow);
    return ws + this.weekOffset() * 7 * DAY;
  });

  protected readonly weekDays = computed((): readonly number[] => {
    const ws = this.weekStartMs();
    return Array.from({ length: 7 }, (_, i) => ws + i * DAY);
  });

  protected readonly isCurrentWeek = computed(() => this.weekOffset() === 0);

  protected readonly todayKeyVal = computed(() => dayKey(this.clock.now()));

  // ── Lessons ───────────────────────────────────────────────────────
  protected readonly lessons = computed((): readonly Lesson[] => {
    const from = this.weekStartMs();
    return this.lessonRepo.getLessons(from, from + 7 * DAY);
  });

  protected readonly counts = computed(() => {
    const ls = this.lessons();
    return {
      all:      ls.length,
      done:     ls.filter((l) => l.status === 'done').length,
      canceled: ls.filter((l) => l.status === 'canceled').length,
      upcoming: ls.filter((l) => l.status === 'upcoming' || l.status === 'live').length,
    };
  });

  // ── Time grid ─────────────────────────────────────────────────────
  protected readonly startH = computed(() => {
    const ls = this.lessons();
    if (!ls.length) return START_H;
    return Math.min(START_H, ...ls.map((l) => zoned(l.start, 'uae').getUTCHours()));
  });

  protected readonly endH = computed(() => {
    const ls = this.lessons();
    if (!ls.length) return END_H;
    return Math.max(
      END_H,
      ...ls.map((l) => {
        const d = zoned(l.start, 'uae');
        return Math.min(24, Math.ceil(d.getUTCHours() + (d.getUTCMinutes() + l.duration) / 60));
      }),
    );
  });

  protected readonly hours = computed((): readonly number[] => {
    const s = this.startH();
    const e = this.endH();
    return Array.from({ length: e - s }, (_, i) => s + i);
  });

  /** Top offset (px) of the "now" indicator line in the time grid. */
  protected readonly nowTop = computed(() => {
    const realNow = this.clock.now();
    const d = zoned(realNow, 'uae');
    return (d.getUTCHours() - this.startH() + d.getUTCMinutes() / 60) * ROW_H;
  });

  // ── Mobile day picker ─────────────────────────────────────────────
  protected readonly mobileDayIdx = signal(this.initialTodayIndex());

  private initialTodayIndex(): number {
    const now = this.clock.now();
    const ws = weekStart(now);
    const todayK = dayKey(now);
    for (let i = 0; i < 7; i++) {
      if (dayKey(ws + i * DAY) === todayK) return i;
    }
    return 0;
  }

  protected readonly mobileDayLessons = computed((): readonly Lesson[] => {
    const days = this.weekDays();
    const sel = days[this.mobileDayIdx()];
    if (sel === undefined) return [];
    const selKey = dayKey(sel);
    return this.lessons().filter((l) => dayKey(l.start) === selKey);
  });

  // ── Selected lesson (detail panel) ────────────────────────────────
  protected readonly selectedLesson = signal<Lesson | null>(null);

  // ── Add lesson dialog ─────────────────────────────────────────────
  protected readonly showAddDialog = signal(false);

  // ── Week label ────────────────────────────────────────────────────
  protected readonly weekLabel = computed((): string => {
    const ws = this.weekStartMs();
    const lang = this.i18n.lang();
    const a = zoned(ws, 'uae');
    const b = zoned(ws + 6 * DAY, 'uae');
    const am = monthName(a.getUTCMonth(), lang);
    const bm = monthName(b.getUTCMonth(), lang);
    return am === bm
      ? `${a.getUTCDate()} – ${b.getUTCDate()} ${bm} ${b.getUTCFullYear()}`
      : `${a.getUTCDate()} ${am} – ${b.getUTCDate()} ${bm} ${b.getUTCFullYear()}`;
  });

  // ── Template helpers ──────────────────────────────────────────────
  protected dayKey = dayKey;
  protected dayName = dayName;
  protected dayShort = dayShort;
  protected fmtTime = fmtTime;
  protected fmtHour = fmtHour;

  protected isToday(dayMs: number): boolean {
    return dayKey(dayMs) === this.todayKeyVal();
  }

  protected lessonsForDay(dayMs: number): readonly Lesson[] {
    const dk = dayKey(dayMs);
    return this.lessons().filter((l) => dayKey(l.start) === dk);
  }

  protected lessonTop(lesson: Lesson): number {
    const d = zoned(lesson.start, 'uae');
    return (d.getUTCHours() - this.startH() + d.getUTCMinutes() / 60) * ROW_H;
  }

  protected lessonHeight(lesson: Lesson): number {
    return Math.max((lesson.duration / 60) * ROW_H - 4, 20);
  }

  protected studentNameFor(studentId: string): string {
    const s = this.studentRepo.getById(studentId);
    return s ? studentName(s, this.i18n.lang()) : studentId;
  }

  protected subjectName(id: SubjectId): string {
    const s = SUBJECTS[id];
    return this.i18n.lang() === 'en' ? s.nameEn : s.name;
  }

  protected fmtDow(dayMs: number, lang = this.i18n.lang()): string {
    return dayName(zoned(dayMs, 'uae').getUTCDay(), lang);
  }

  protected fmtDowShort(dayMs: number, lang = this.i18n.lang()): string {
    return dayShort(zoned(dayMs, 'uae').getUTCDay(), lang);
  }

  protected fmtDayNum(dayMs: number): number {
    return zoned(dayMs, 'uae').getUTCDate();
  }

  protected fmtHourForCol(hourVal: number): string {
    // hourVal is a wall-clock hour in UAE; build a fake timestamp for fmtHour
    const ms = this.weekStartMs() + hourVal * 3_600_000;
    return fmtHour(ms, 'uae', this.i18n.lang());
  }

  protected fmtHourEgyptForCol(hourVal: number): string {
    const ms = this.weekStartMs() + hourVal * 3_600_000;
    return fmtHour(ms, 'egypt', this.i18n.lang());
  }

  protected hasLessons(dayMs: number): boolean {
    return this.lessonsForDay(dayMs).length > 0;
  }

  // ── Navigation ────────────────────────────────────────────────────
  protected prevWeek(): void {
    this.weekOffset.update((o) => o - 1);
    this.mobileDayIdx.set(0);
  }

  protected nextWeek(): void {
    this.weekOffset.update((o) => o + 1);
    this.mobileDayIdx.set(0);
  }

  protected goToToday(): void {
    this.weekOffset.set(0);
    // Find today in the week
    const todayK = dayKey(this.clock.now());
    const days = this.weekDays();
    const idx = days.findIndex((d) => dayKey(d) === todayK);
    this.mobileDayIdx.set(idx >= 0 ? idx : 0);
  }

  // ── Lesson actions ────────────────────────────────────────────────
  protected selectLesson(lesson: Lesson): void {
    this.selectedLesson.set(lesson);
  }

  protected closeDetail(): void {
    this.selectedLesson.set(null);
  }

  protected markDone(lesson: Lesson): void {
    this.lessonRepo.markDone(lesson.id);
    this.selectedLesson.set(null);
    this.notice.show(
      this.i18n.t('تم تسجيل الدرس كمكتمل ✓', 'Lesson marked as done ✓'),
    );
  }

  protected cancelLesson(lesson: Lesson): void {
    this.lessonRepo.cancelLesson(lesson.id);
    this.selectedLesson.set(null);
    this.notice.show(
      this.i18n.t('تم إلغاء الدرس', 'Lesson cancelled'),
      this.i18n.t('يمكن إعادة جدولة الدرس في وقت آخر.', 'You can reschedule the lesson at another time.'),
    );
  }

  protected restoreLesson(lesson: Lesson): void {
    // Canceled sample lessons have no teacher status to undo, so past ones are marked done.
    if (lesson.start < this.clock.now()) this.lessonRepo.markDone(lesson.id);
    else this.lessonRepo.restoreLesson(lesson.id);
    this.selectedLesson.set(null);
    this.notice.show(this.i18n.t('تمت إعادة الدرس', 'Lesson restored'));
  }

  protected onLessonAdded(): void {
    this.showAddDialog.set(false);
    this.notice.show(
      this.i18n.t('تمت إضافة الدرس ✓', 'Lesson added ✓'),
    );
  }

  // ── Utility ───────────────────────────────────────────────────────
  protected canAction(lesson: Lesson): boolean {
    return lesson.status === 'upcoming' || lesson.status === 'live';
  }

  protected statusLabel(status: Lesson['status']): string {
    const map: Record<Lesson['status'], [string, string]> = {
      done:     ['تم', 'Done'],
      canceled: ['أُلغي', 'Canceled'],
      upcoming: ['قادم', 'Upcoming'],
      live:     ['جارٍ الآن', 'Live now'],
    };
    const [ar, en] = map[status];
    return this.i18n.t(ar, en);
  }

  protected statusDotClass(status: Lesson['status']): string {
    switch (status) {
      case 'done':     return 'bg-success';
      case 'canceled': return 'bg-destructive';
      case 'live':     return 'bg-primary-foreground animate-pulse';
      default:         return 'bg-muted-foreground';
    }
  }

  protected fmtLessonTime(lesson: Lesson): string {
    return fmtTime(lesson.start, 'uae', this.i18n.lang());
  }

  protected fmtLessonTimeEgypt(lesson: Lesson): string {
    return fmtTime(lesson.start, 'egypt', this.i18n.lang());
  }

  protected fmtLessonDow(lesson: Lesson): string {
    return dayName(zoned(lesson.start, 'uae').getUTCDay(), this.i18n.lang());
  }
}
