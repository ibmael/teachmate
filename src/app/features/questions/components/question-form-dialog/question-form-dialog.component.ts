import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import {
  DIFFICULTIES,
  QUESTION_KINDS,
  type CreateQuestionInput,
  type Difficulty,
  type Question,
  type QuestionKind,
} from '../../../../core/models/question.model';
import { GRADES, SUBJECTS, SUBJECT_IDS, type Grade, type SubjectId } from '../../../../core/models/tutor.model';
import { I18nService } from '../../../../core/services/i18n.service';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';

export type QuestionFormValue = CreateQuestionInput;

@Component({
  selector: 'app-question-form-dialog',
  imports: [ReactiveFormsModule, DialogComponent],
  templateUrl: './question-form-dialog.component.html',
  styleUrl: './question-form-dialog.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  protected readonly i18n = inject(I18nService);

  readonly open = input<boolean>(false);
  readonly question = input<Question | null>(null);

  readonly closed = output<void>();
  readonly saved = output<QuestionFormValue>();

  protected readonly submitted = signal(false);
  protected readonly subjects = SUBJECT_IDS;
  protected readonly subjectMeta = SUBJECTS;
  protected readonly grades = GRADES;
  protected readonly difficulties = DIFFICULTIES;
  protected readonly kinds = QUESTION_KINDS;

  protected readonly form = this.fb.nonNullable.group({
    subject: ['chemistry' as SubjectId, [Validators.required]],
    grade: [10 as Grade, [Validators.required]],
    topic: ['', [Validators.required]],
    topicEn: [''],
    difficulty: ['medium' as Difficulty, [Validators.required]],
    kind: ['mcq' as QuestionKind, [Validators.required]],
    text: ['', [Validators.required]],
    textEn: [''],
    answer: ['', [Validators.required]],
    answerEn: [''],
    options: this.fb.nonNullable.array(['', '', '', '']),
  });

  protected readonly isChoice = computed(() => this.form.controls.kind.value === 'mcq');

  constructor() {
    effect(() => {
      if (!this.open()) return;
      const question = this.question();
      this.submitted.set(false);
      const options = question?.options?.length ? [...question.options] : ['', '', '', ''];
      while (options.length < 4) options.push('');
      this.form.reset({
        subject: question?.subject ?? 'chemistry',
        grade: question?.grade ?? 10,
        topic: question?.topic ?? '',
        topicEn: question?.topicEn ?? '',
        difficulty: question?.difficulty ?? 'medium',
        kind: question?.kind ?? 'mcq',
        text: question?.text ?? '',
        textEn: question?.textEn ?? '',
        answer: question?.answer ?? '',
        answerEn: question?.answerEn ?? '',
        options: options.slice(0, 4),
      });
    });
  }

  protected optionAt(index: number) {
    return this.form.controls.options.at(index);
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    const options = value.options.map((option) => option.trim()).filter((option) => option.length > 0);

    if (value.kind === 'mcq' && options.length < 2) {
      this.submitted.set(true);
      return;
    }

    this.saved.emit({
      subject: value.subject,
      grade: value.grade,
      topic: value.topic.trim(),
      topicEn: value.topicEn.trim() || undefined,
      difficulty: value.difficulty,
      kind: value.kind,
      text: value.text.trim(),
      textEn: value.textEn.trim() || undefined,
      options: value.kind === 'mcq' ? options : [],
      optionsEn: undefined,
      answer: value.answer.trim(),
      answerEn: value.answerEn.trim() || undefined,
    });
  }
}
