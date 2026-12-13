import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  LucideCheck,
  LucideLibrary,
  LucidePencil,
  LucidePlus,
  LucideSearch,
  LucideTrash2,
  LucideX,
} from '@lucide/angular';

import { gradeLabel, subjectName } from '../../core/data/tutor-mock.data';
import {
  DIFFICULTIES,
  difficultyLabel,
  kindLabel,
  type Difficulty,
  type Question,
} from '../../core/models/question.model';
import { GRADES, SUBJECTS, SUBJECT_IDS, type Grade, type SubjectId } from '../../core/models/tutor.model';
import { QuestionRepository } from '../../core/repositories/question.repository';
import { I18nService } from '../../core/services/i18n.service';
import { NoticeService } from '../../core/services/notice.service';
import {
  QuestionFormDialogComponent,
  type QuestionFormValue,
} from './components/question-form-dialog/question-form-dialog.component';

@Component({
  selector: 'app-questions',
  imports: [
    QuestionFormDialogComponent,
    LucideCheck,
    LucideLibrary,
    LucidePencil,
    LucidePlus,
    LucideSearch,
    LucideTrash2,
    LucideX,
  ],
  templateUrl: './questions.component.html',
  styleUrl: './questions.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionsComponent {
  private readonly questionRepo = inject(QuestionRepository);
  private readonly notice = inject(NoticeService);
  protected readonly i18n = inject(I18nService);

  protected readonly subjects = SUBJECT_IDS;
  protected readonly subjectMeta = SUBJECTS;
  protected readonly grades = GRADES;
  protected readonly difficulties = DIFFICULTIES;

  protected readonly search = signal('');
  protected readonly subject = signal<SubjectId | 'all'>('all');
  protected readonly grade = signal<Grade | 'all'>('all');
  protected readonly difficulty = signal<Difficulty | 'all'>('all');
  protected readonly editing = signal<Question | null>(null);
  protected readonly dialogOpen = signal(false);
  protected readonly pendingDelete = signal<string | null>(null);

  private readonly all = computed(() => this.questionRepo.questions());

  protected readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    return this.all().filter((question) => {
      if (this.subject() !== 'all' && question.subject !== this.subject()) return false;
      if (this.grade() !== 'all' && question.grade !== this.grade()) return false;
      if (this.difficulty() !== 'all' && question.difficulty !== this.difficulty()) return false;
      if (!term) return true;
      return (
        question.text.toLowerCase().includes(term) ||
        (question.textEn ?? '').toLowerCase().includes(term) ||
        question.topic.toLowerCase().includes(term) ||
        (question.topicEn ?? '').toLowerCase().includes(term)
      );
    });
  });

  protected readonly counts = computed(() => {
    const byDifficulty: Record<Difficulty | 'all', number> = {
      all: this.all().length,
      easy: 0,
      medium: 0,
      hard: 0,
    };
    for (const question of this.all()) byDifficulty[question.difficulty]++;
    return byDifficulty;
  });

  protected subjectLabel(subject: SubjectId): string {
    return subjectName(subject, this.i18n.lang());
  }

  protected gradeOf(grade: Grade): string {
    return gradeLabel(grade, this.i18n.lang());
  }

  protected difficultyOf(difficulty: Difficulty): string {
    return difficultyLabel(difficulty, this.i18n.lang());
  }

  protected kindOf(question: Question): string {
    return kindLabel(question.kind, this.i18n.lang());
  }

  protected questionText(question: Question): string {
    return this.i18n.lang() === 'en' ? (question.textEn ?? question.text) : question.text;
  }

  protected topicText(question: Question): string {
    return this.i18n.lang() === 'en' ? (question.topicEn ?? question.topic) : question.topic;
  }

  protected optionText(question: Question, index: number): string {
    const list = this.i18n.lang() === 'en' ? (question.optionsEn ?? question.options) : question.options;
    return list[index] ?? '';
  }

  protected answerText(question: Question): string {
    return this.i18n.lang() === 'en' ? (question.answerEn ?? question.answer) : question.answer;
  }

  protected difficultyChip(difficulty: Difficulty): string {
    return DIFFICULTIES.find((d) => d.id === difficulty)?.chip ?? 'bg-muted';
  }

  protected setSearch(value: string): void {
    this.search.set(value);
  }

  protected setSubject(value: string): void {
    this.subject.set(value as SubjectId | 'all');
  }

  protected setGrade(value: string): void {
    this.grade.set(value === 'all' ? 'all' : (Number(value) as Grade));
  }

  protected setDifficulty(value: string): void {
    this.difficulty.set(value as Difficulty | 'all');
  }

  protected openCreate(): void {
    this.editing.set(null);
    this.dialogOpen.set(true);
  }

  protected openEdit(question: Question): void {
    this.editing.set(question);
    this.dialogOpen.set(true);
  }

  protected closeDialog(): void {
    this.dialogOpen.set(false);
    this.editing.set(null);
  }

  protected onSaved(value: QuestionFormValue): void {
    const editing = this.editing();
    if (editing) {
      this.questionRepo.update(editing.id, value);
      this.notice.show(this.i18n.t('تم تعديل السؤال', 'Question updated'));
    } else {
      this.questionRepo.create(value);
      this.notice.show(this.i18n.t('تمت إضافة السؤال', 'Question added'));
    }
    this.closeDialog();
  }

  protected confirmDelete(id: string): void {
    this.pendingDelete.set(id);
  }

  protected cancelDelete(): void {
    this.pendingDelete.set(null);
  }

  protected remove(id: string): void {
    this.questionRepo.delete(id);
    this.pendingDelete.set(null);
    this.notice.show(this.i18n.t('تم حذف السؤال', 'Question deleted'));
  }
}
