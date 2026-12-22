import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideLibrary, LucidePencil, LucidePlus, LucideSearch, LucideTrash2 } from '@lucide/angular';

import {
  DIFFICULTIES,
  DIFFICULTY_META,
  QUESTION_TYPES,
  QUESTION_TYPE_META,
} from '../../core/data/labels.data';
import { TOPICS, subjectName } from '../../core/data/tutor-mock.data';
import {
  SUBJECTS,
  SUBJECT_IDS,
  type Difficulty,
  type Question,
  type QuestionText,
  type QuestionType,
  type SubjectId,
} from '../../core/models/tutor.model';
import { WorksheetRepository } from '../../core/repositories/worksheet.repository';
import { I18nService } from '../../core/services/i18n.service';
import { NoticeService } from '../../core/services/notice.service';
import { newId, type Lang } from '../../core/utils/format.util';
import { DialogComponent } from '../../shared/components/dialog/dialog.component';
import { RichTextComponent } from '../../shared/components/rich-text/rich-text.component';

@Component({
  selector: 'app-question-bank',
  imports: [
    ReactiveFormsModule,
    DialogComponent,
    RichTextComponent,
    LucideLibrary,
    LucidePencil,
    LucidePlus,
    LucideSearch,
    LucideTrash2,
  ],
  templateUrl: './question-bank.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionBankComponent {
  protected readonly i18n = inject(I18nService);
  private readonly repo = inject(WorksheetRepository);
  private readonly notice = inject(NoticeService);

  protected readonly subjectIds = SUBJECT_IDS;
  protected readonly subjects = SUBJECTS;
  protected readonly topics = TOPICS;
  protected readonly difficulties = DIFFICULTIES;
  protected readonly difficultyMeta = DIFFICULTY_META;
  protected readonly types = QUESTION_TYPES;
  protected readonly typeMeta = QUESTION_TYPE_META;

  protected readonly search = signal('');
  protected readonly subject = signal<SubjectId | ''>('');
  protected readonly topic = signal('');
  protected readonly difficulty = signal<Difficulty | ''>('');

  protected readonly total = computed(() => this.repo.questions().length);
  protected readonly questions = computed(() => {
    const query = this.search().trim().toLowerCase();
    const subject = this.subject();
    const topic = this.topic();
    const difficulty = this.difficulty();
    return this.repo
      .questions()
      .filter(
        (q) =>
          (!subject || q.subject === subject) &&
          (!topic || q.topic === topic) &&
          (!difficulty || q.difficulty === difficulty) &&
          (!query ||
            [q.ar?.text, q.en?.text, q.topic, this.i18n.d(q.topic)].some((t) =>
              t?.toLowerCase().includes(query),
            )),
      )
      .map((q) => ({ q, body: this.bodyOf(q), lang: this.langOf(q) }));
  });

  // ── Editor ────────────────────────────────────────────────────────
  protected readonly editing = signal<Question | 'new' | null>(null);
  protected readonly deleting = signal<Question | null>(null);
  protected readonly submitted = signal(false);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    lang: ['ar' as Lang],
    subject: ['chemistry' as SubjectId],
    topic: [''],
    difficulty: ['medium' as Difficulty],
    type: ['mcq' as QuestionType],
    text: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(1000)]],
    /** Multiple choice: the first option is the right one; worksheets shuffle them. */
    options: ['', Validators.maxLength(1000)],
    answer: ['', Validators.maxLength(1000)],
  });

  protected setSubject(value: string): void {
    this.subject.set(value as SubjectId | '');
    this.topic.set('');
  }

  protected setDifficulty(value: string): void {
    this.difficulty.set(value as Difficulty | '');
  }

  protected subjectLabel(id: SubjectId): string {
    return subjectName(id, this.i18n.lang());
  }

  protected openNew(): void {
    const subject = this.subject() || 'chemistry';
    this.submitted.set(false);
    this.form.enable();
    this.form.reset({
      lang: this.i18n.lang(),
      subject,
      topic: this.topic() || TOPICS[subject][0]!,
    });
    this.editing.set('new');
  }

  protected openEdit(q: Question): void {
    const lang = this.langOf(q);
    const body = this.bodyOf(q);
    const wrong = (body.options ?? []).filter((o) => o !== body.answer);
    this.submitted.set(false);
    this.form.reset({
      lang,
      subject: q.subject,
      topic: q.topic,
      difficulty: q.difficulty,
      type: q.type,
      text: body.text,
      options: q.type === 'mcq' ? [body.answer, ...wrong].join('\n') : '',
      answer: q.type === 'mcq' ? '' : body.answer,
    });
    // The other language's version has to keep matching the type.
    this.form.controls.type.disable();
    this.form.controls.lang.disable();
    this.editing.set(q);
  }

  protected onFormSubjectChange(): void {
    this.form.controls.topic.setValue(TOPICS[this.form.controls.subject.value][0]!);
  }

  protected answerError(): string | null {
    if (!this.submitted() || this.readBody()) return null;
    return this.form.controls.type.value === 'mcq'
      ? this.i18n.t('اكتبي من خيارين إلى ستة خيارات مختلفة', 'Enter two to six different options')
      : this.i18n.t('اكتبي الإجابة النموذجية', 'Enter the model answer');
  }

  protected save(): void {
    this.submitted.set(true);
    const target = this.editing();
    const body = this.readBody();
    if (!target || !body || this.form.invalid) return;
    const v = this.form.getRawValue();
    this.repo.saveQuestion({
      ...(target === 'new' ? { id: newId('q') } : target),
      subject: v.subject,
      topic: v.topic,
      difficulty: v.difficulty,
      type: v.type,
      [v.lang]: body,
    });
    this.editing.set(null);
    this.notice.show(this.i18n.t('تم حفظ السؤال', 'Question saved'));
  }

  protected confirmDelete(): void {
    const q = this.deleting();
    if (q) this.repo.deleteQuestion(q.id);
    this.deleting.set(null);
  }

  private readBody(): QuestionText | null {
    const v = this.form.getRawValue();
    const text = v.text.trim();
    if (v.type !== 'mcq') {
      const answer = v.answer.trim();
      return answer ? { text, answer } : null;
    }
    const options = v.options
      .split('\n')
      .map((o) => o.trim())
      .filter(Boolean);
    const valid =
      options.length >= 2 && options.length <= 6 && new Set(options).size === options.length;
    return valid ? { text, options, answer: options[0]! } : null;
  }

  /** The interface language when the question has it, otherwise the one it was written in. */
  private langOf(q: Question): Lang {
    const lang = this.i18n.lang();
    if (q[lang]) return lang;
    return lang === 'ar' ? 'en' : 'ar';
  }

  private bodyOf(q: Question): QuestionText {
    return q[this.langOf(q)] ?? { text: '', answer: '' };
  }
}
