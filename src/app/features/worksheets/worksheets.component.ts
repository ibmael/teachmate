import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideClipboardList,
  LucidePrinter,
  LucideRefreshCw,
  LucideSave,
  LucideSend,
  LucideSparkles,
  LucideTrash2,
  LucideX,
} from '@lucide/angular';

import {
  DIFFICULTIES,
  DIFFICULTY_META,
  QUESTION_TYPES,
  QUESTION_TYPE_META,
} from '../../core/data/labels.data';
import { TOPICS, studentName, subjectName, teacherName } from '../../core/data/tutor-mock.data';
import {
  SUBJECT_IDS,
  type Difficulty,
  type Question,
  type QuestionType,
  type SubjectId,
  type Worksheet,
} from '../../core/models/tutor.model';
import { RecordsRepository } from '../../core/repositories/records.repository';
import { StudentRepository } from '../../core/repositories/student.repository';
import { WorksheetRepository } from '../../core/repositories/worksheet.repository';
import { I18nService } from '../../core/services/i18n.service';
import { NoticeService } from '../../core/services/notice.service';
import { SettingsService } from '../../core/services/settings.service';
import { dayKey, newId, uaeTime, type Lang } from '../../core/utils/format.util';
import { matchingQuestions, pickQuestions } from '../../core/utils/worksheet.util';
import { DialogComponent } from '../../shared/components/dialog/dialog.component';
import { RichTextComponent } from '../../shared/components/rich-text/rich-text.component';

const LETTERS: Record<Lang, string[]> = {
  ar: ['أ', 'ب', 'ج', 'د', 'هـ', 'و'],
  en: ['A', 'B', 'C', 'D', 'E', 'F'],
};

@Component({
  selector: 'app-worksheets',
  imports: [
    RouterLink,
    DialogComponent,
    RichTextComponent,
    LucideClipboardList,
    LucidePrinter,
    LucideRefreshCw,
    LucideSave,
    LucideSend,
    LucideSparkles,
    LucideTrash2,
    LucideX,
  ],
  templateUrl: './worksheets.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorksheetsComponent {
  protected readonly i18n = inject(I18nService);
  private readonly repo = inject(WorksheetRepository);
  private readonly records = inject(RecordsRepository);
  private readonly studentRepo = inject(StudentRepository);
  private readonly settings = inject(SettingsService);
  private readonly notice = inject(NoticeService);

  protected readonly subjectIds = SUBJECT_IDS;
  protected readonly allTopics = TOPICS;
  protected readonly difficulties = DIFFICULTIES;
  protected readonly difficultyMeta = DIFFICULTY_META;
  protected readonly types = QUESTION_TYPES;
  protected readonly typeMeta = QUESTION_TYPE_META;
  protected readonly letters = LETTERS;

  // ── Criteria ──────────────────────────────────────────────────────
  protected readonly subject = signal<SubjectId>('chemistry');
  protected readonly topics = signal<readonly string[]>([]);
  protected readonly difficulty = signal<Difficulty | ''>('');
  protected readonly type = signal<QuestionType | ''>('');
  protected readonly lang = signal<Lang>(this.i18n.lang());
  protected readonly count = signal(5);

  protected readonly pool = computed(() =>
    matchingQuestions(this.repo.questions(), {
      subject: this.subject(),
      lang: this.lang(),
      topics: this.topics(),
      difficulty: this.difficulty(),
      type: this.type(),
    }),
  );

  // ── Current sheet ─────────────────────────────────────────────────
  protected readonly sheet = signal<Worksheet | null>(null);
  protected readonly withAnswers = signal(true);
  protected readonly saved = this.repo.worksheets.bind(this.repo);
  protected readonly deleting = signal<Worksheet | null>(null);
  protected readonly students = computed(() =>
    this.studentRepo.students().map((s) => ({ id: s.id, name: studentName(s, this.i18n.lang()) })),
  );

  protected readonly teacher = computed(() =>
    teacherName(this.settings.settings(), this.sheet()?.lang ?? 'ar'),
  );

  /** Questions of the same subject and language that are not on the sheet yet. */
  private readonly spare = computed(() => {
    const sheet = this.sheet();
    if (!sheet) return [];
    const used = new Set(sheet.questions.map((q) => q.id));
    return this.repo
      .questions()
      .filter((q) => q.subject === sheet.subject && q[sheet.lang] && !used.has(q.id));
  });

  // ── Assign dialog ─────────────────────────────────────────────────
  protected readonly assigning = signal(false);
  protected readonly assignStudent = signal('');
  protected readonly assignDue = signal('');

  protected setSubject(value: string): void {
    this.subject.set(value as SubjectId);
    this.topics.set([]);
  }

  protected toggleTopic(topic: string): void {
    this.topics.update((list) =>
      list.includes(topic) ? list.filter((t) => t !== topic) : [...list, topic],
    );
  }

  protected setDifficulty(value: string): void {
    this.difficulty.set(value as Difficulty | '');
  }

  protected setType(value: string): void {
    this.type.set(value as QuestionType | '');
  }

  protected setLang(value: string): void {
    this.lang.set(value === 'en' ? 'en' : 'ar');
  }

  protected setCount(value: string): void {
    this.count.set(Math.min(30, Math.max(1, Math.round(Number(value)) || 1)));
  }

  protected generate(): void {
    const lang = this.lang();
    const questions = pickQuestions(this.pool(), this.count(), lang);
    if (!questions.length) return;
    const topics = this.topics();
    const about =
      topics.length === 1 && lang === 'ar' ? topics[0]! : subjectName(this.subject(), lang);
    this.sheet.set({
      id: newId('ws'),
      title: lang === 'en' ? `Worksheet: ${about}` : `ورقة عمل: ${about}`,
      subject: this.subject(),
      lang,
      createdAt: Date.now(),
      questions,
    });
  }

  protected setTitle(title: string): void {
    this.sheet.update((s) => (s ? { ...s, title } : s));
  }

  protected removeQuestion(id: string): void {
    this.sheet.update((s) =>
      s ? { ...s, questions: s.questions.filter((q) => q.id !== id) } : s,
    );
  }

  /** Swaps in another question, preferring the same topic. */
  protected replaceQuestion(question: Question): void {
    const sheet = this.sheet();
    if (!sheet) return;
    const sameTopic = this.spare().filter((q) => q.topic === question.topic);
    const [next] = pickQuestions(sameTopic.length ? sameTopic : this.spare(), 1, sheet.lang);
    if (!next) {
      this.notice.show(
        this.i18n.t('لا توجد أسئلة أخرى في هذه المادة', 'No other questions in this subject'),
      );
      return;
    }
    this.sheet.set({
      ...sheet,
      questions: sheet.questions.map((q) => (q.id === question.id ? next : q)),
    });
  }

  protected save(): void {
    if (this.store()) this.notice.show(this.i18n.t('تم حفظ ورقة العمل', 'Worksheet saved'));
  }

  protected open(sheet: Worksheet): void {
    this.sheet.set(sheet);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected confirmDelete(): void {
    const target = this.deleting();
    if (target) {
      this.repo.deleteWorksheet(target.id);
      if (this.sheet()?.id === target.id) this.sheet.set(null);
    }
    this.deleting.set(null);
  }

  protected openAssign(): void {
    this.assignStudent.set('');
    this.assignDue.set(dayKey(Date.now() + 7 * 86_400_000));
    this.assigning.set(true);
  }

  protected assign(): void {
    const student = this.students().find((s) => s.id === this.assignStudent());
    const [y, m, d] = this.assignDue().split('-').map(Number);
    if (!student || !y || !m || !d) return;
    const sheet = this.store();
    if (!sheet) return;
    this.records.addHomework({
      studentId: student.id,
      subject: sheet.subject,
      title: sheet.title,
      due: uaeTime(y, m - 1, d, 18),
      worksheetId: sheet.id,
    });
    this.assigning.set(false);
    this.notice.show(
      this.i18n.t(`أُضيفت إلى واجبات ${student.name}`, `Added to ${student.name}'s homework`),
    );
  }

  protected print(): void {
    window.print();
  }

  protected subjectLabel(id: SubjectId, lang: Lang = this.i18n.lang()): string {
    return subjectName(id, lang);
  }

  protected answerLetter(q: Question, lang: Lang): string {
    const body = q[lang];
    const index = q.type === 'mcq' ? (body?.options?.indexOf(body.answer) ?? -1) : -1;
    return index >= 0 ? `${LETTERS[lang][index]}) ` : '';
  }

  private store(): Worksheet | null {
    const sheet = this.sheet();
    if (!sheet || !sheet.questions.length) return null;
    const title =
      sheet.title.trim() ||
      (sheet.lang === 'en' ? 'Worksheet' : 'ورقة عمل');
    const next = { ...sheet, title };
    this.sheet.set(next);
    this.repo.saveWorksheet(next);
    return next;
  }
}
