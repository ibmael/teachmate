import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideCircleAlert,
  LucideClipboardList,
  LucidePrinter,
  LucideRotateCcw,
  LucideSparkles,
} from '@lucide/angular';

import { gradeLabel, studentName, subjectName, teacherName } from '../../core/data/tutor-mock.data';
import { buildWorksheet, topicsFor, type Worksheet } from '../../core/data/worksheet.util';
import { DIFFICULTIES, type Difficulty } from '../../core/models/question.model';
import { GRADES, SUBJECT_IDS, type Grade, type SubjectId } from '../../core/models/tutor.model';
import { QuestionRepository } from '../../core/repositories/question.repository';
import { SettingsRepository } from '../../core/repositories/settings.repository';
import { I18nService } from '../../core/services/i18n.service';
import { NoticeService } from '../../core/services/notice.service';
import { fmtDayDateYear } from '../../core/utils/format.util';
import { HomeworkDialogComponent } from '../../shared/components/homework-dialog/homework-dialog.component';

@Component({
  selector: 'app-worksheets',
  imports: [
    HomeworkDialogComponent,
    ReactiveFormsModule,
    LucideCircleAlert,
    LucideClipboardList,
    LucidePrinter,
    LucideRotateCcw,
    LucideSparkles,
  ],
  templateUrl: './worksheets.component.html',
  styleUrl: './worksheets.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorksheetsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly questionRepo = inject(QuestionRepository);
  private readonly settingsRepo = inject(SettingsRepository);
  private readonly notice = inject(NoticeService);
  protected readonly i18n = inject(I18nService);

  protected readonly subjects = SUBJECT_IDS;
  protected readonly grades = GRADES;
  protected readonly difficulties = DIFFICULTIES;
  protected readonly generated = signal<Worksheet | null>(null);
  protected readonly includeKey = signal(true);
  protected readonly submitted = signal(false);
  protected readonly assigning = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    subject: ['chemistry' as SubjectId, [Validators.required]],
    grade: [10 as Grade, [Validators.required]],
    difficulty: ['any' as Difficulty | 'any'],
    count: [8, [Validators.required, Validators.min(1), Validators.max(30)]],
    title: [''],
  });

  private readonly subject = toSignal(this.form.controls.subject.valueChanges, {
    initialValue: this.form.controls.subject.value,
  });
  private readonly grade = toSignal(this.form.controls.grade.valueChanges, {
    initialValue: this.form.controls.grade.value,
  });

  /** Topics that actually have questions for the chosen subject and grade. */
  protected readonly topics = computed(() =>
    topicsFor(this.questionRepo.questions(), this.subject(), this.grade()),
  );

  protected readonly selectedTopics = signal<string[]>([]);

  protected readonly teacher = computed(() => teacherName(this.settingsRepo.settings(), this.i18n.lang()));

  constructor() {
    effect(() => {
      // Changing subject or grade invalidates a topic selection from the old pair.
      this.subject();
      this.grade();
      this.selectedTopics.set([]);
    });
  }

  protected subjectLabel(subject: SubjectId): string {
    return subjectName(subject, this.i18n.lang());
  }

  protected gradeOf(grade: Grade): string {
    return gradeLabel(grade, this.i18n.lang());
  }

  protected topicLabel(topic: string, topicEn?: string): string {
    return this.i18n.lang() === 'en' ? (topicEn ?? topic) : topic;
  }

  protected toggleTopic(topic: string): void {
    this.selectedTopics.update((list) =>
      list.includes(topic) ? list.filter((item) => item !== topic) : [...list, topic],
    );
  }

  protected isTopicSelected(topic: string): boolean {
    return this.selectedTopics().includes(topic);
  }

  protected questionText(index: number): string {
    const worksheet = this.generated();
    const question = worksheet?.questions[index];
    if (!question) return '';
    return this.i18n.lang() === 'en' ? (question.textEn ?? question.text) : question.text;
  }

  protected optionsOf(index: number): string[] {
    const worksheet = this.generated();
    const question = worksheet?.questions[index];
    if (!question) return [];
    return this.i18n.lang() === 'en' ? (question.optionsEn ?? question.options) : question.options;
  }

  protected answerOf(index: number): string {
    const worksheet = this.generated();
    const question = worksheet?.questions[index];
    if (!question) return '';
    return this.i18n.lang() === 'en' ? (question.answerEn ?? question.answer) : question.answer;
  }

  protected kindOf(index: number): string {
    const worksheet = this.generated();
    return worksheet?.questions[index]?.kind ?? 'short';
  }

  protected today(): string {
    return fmtDayDateYear(Date.now(), this.i18n.lang());
  }

  protected generate(): void {
    this.submitted.set(true);
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    const title =
      value.title.trim() ||
      `${this.i18n.t('ورقة عمل', 'Worksheet')} — ${this.subjectLabel(value.subject)}`;

    const worksheet = buildWorksheet(
      this.questionRepo.questions(),
      {
        subject: value.subject,
        grade: value.grade,
        difficulty: value.difficulty,
        topics: this.selectedTopics(),
        count: value.count,
      },
      title,
    );

    this.generated.set(worksheet);
    this.submitted.set(false);

    if (worksheet.questions.length === 0) {
      this.notice.show(
        this.i18n.t('مفيش أسئلة بالفلتر ده', 'No questions match that filter'),
        this.i18n.t('غيّر الصف أو الصعوبة أو ضيف أسئلة للبنك.', 'Change the grade or level, or add questions to the bank.'),
      );
    } else if (worksheet.questions.length < value.count) {
      this.notice.show(
        this.i18n.t('البنك مكفّاش العدد المطلوب', 'The bank had fewer questions'),
        this.i18n.t('الورقة فيها كل اللي موجود في الفلتر ده.', 'The sheet uses everything the filter could find.'),
      );
    }
  }

  protected clear(): void {
    this.generated.set(null);
  }

  protected print(): void {
    window.print();
  }
}
