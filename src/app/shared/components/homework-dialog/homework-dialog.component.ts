import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, output, signal } from '@angular/core';

import { studentName, subjectName } from '../../../core/data/tutor-mock.data';
import { SUBJECT_IDS, type SubjectId } from '../../../core/models/tutor.model';
import { RecordsRepository } from '../../../core/repositories/records.repository';
import { StudentRepository } from '../../../core/repositories/student.repository';
import { I18nService } from '../../../core/services/i18n.service';
import { NoticeService } from '../../../core/services/notice.service';
import { dayKey, uaeTime } from '../../../core/utils/format.util';
import { DialogComponent } from '../dialog/dialog.component';

const WEEK = 7 * 86_400_000;

/** Sets homework for one student. Render it only while it is open. */
@Component({
  selector: 'app-homework-dialog',
  imports: [DialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog [heading]="i18n.t('إضافة واجب', 'Set homework')" (closed)="closed.emit()">
      <form class="space-y-4" novalidate (submit)="$event.preventDefault(); save()">
        @if (!studentId()) {
          <label class="grid content-start gap-1.5 text-sm font-medium">
            {{ i18n.t('الطالب', 'Student') }}
            <select class="field" (change)="chosen.set($any($event.target).value)">
              <option value="" disabled selected>{{ i18n.t('اختاري طالبًا…', 'Select a student…') }}</option>
              @for (s of students(); track s.id) {
                <option [value]="s.id">{{ s.label }}</option>
              }
            </select>
          </label>
        }
        <label class="grid content-start gap-1.5 text-sm font-medium">
          {{ i18n.t('عنوان الواجب', 'Title') }}
          <input class="field" maxlength="120" [value]="title()" (input)="title.set($any($event.target).value)" />
        </label>
        <div class="grid gap-4 sm:grid-cols-2">
          <label class="grid content-start gap-1.5 text-sm font-medium">
            {{ i18n.t('المادة', 'Subject') }}
            <select class="field" (change)="subject.set($any($event.target).value)">
              @for (id of subjects(); track id) {
                <option [value]="id" [selected]="id === subject()">{{ label(id) }}</option>
              }
            </select>
          </label>
          <label class="grid content-start gap-1.5 text-sm font-medium">
            {{ i18n.t('موعد التسليم', 'Due date') }}
            <input class="field" type="date" [value]="due()" (input)="due.set($any($event.target).value)" />
          </label>
        </div>
        @if (submitted() && !valid()) {
          <p class="text-xs text-destructive" role="alert">
            {{ i18n.t('اكتبي العنوان واختاري الطالب والتاريخ.', 'Enter a title, a student and a date.') }}
          </p>
        }
        <div class="dialog-actions">
          <button type="button" class="btn" (click)="closed.emit()">{{ i18n.t('إلغاء', 'Cancel') }}</button>
          <button type="submit" class="btn-primary">{{ i18n.t('إضافة الواجب', 'Set homework') }}</button>
        </div>
      </form>
    </app-dialog>
  `,
})
export class HomeworkDialogComponent implements OnInit {
  private readonly records = inject(RecordsRepository);
  private readonly studentRepo = inject(StudentRepository);
  private readonly notice = inject(NoticeService);
  protected readonly i18n = inject(I18nService);

  /** Leave empty to let the teacher choose. */
  readonly studentId = input('');
  readonly initialTitle = input('');
  readonly initialSubject = input<SubjectId | null>(null);
  readonly closed = output<void>();

  protected readonly chosen = signal('');
  protected readonly title = signal('');
  protected readonly subject = signal<SubjectId>('chemistry');
  protected readonly due = signal(dayKey(Date.now() + WEEK));
  protected readonly submitted = signal(false);

  protected readonly students = computed(() =>
    this.studentRepo.students().map((s) => ({ id: s.id, label: studentName(s, this.i18n.lang()) })),
  );
  /** From a profile, that student's subjects; from a worksheet, the sheet's own. */
  protected readonly subjects = computed<readonly SubjectId[]>(() => {
    const fixed = this.initialSubject();
    if (fixed) return [fixed];
    return this.studentRepo.getById(this.studentId())?.subjects ?? SUBJECT_IDS;
  });
  protected readonly valid = computed(
    () => Boolean(this.title().trim() && this.due() && (this.studentId() || this.chosen())),
  );

  ngOnInit(): void {
    this.title.set(this.initialTitle());
    this.subject.set(this.subjects()[0] ?? 'chemistry');
  }

  protected label(id: SubjectId): string {
    return subjectName(id, this.i18n.lang());
  }

  protected save(): void {
    this.submitted.set(true);
    if (!this.valid()) return;
    const [y, m, d] = this.due().split('-').map(Number);
    const studentId = this.studentId() || this.chosen();
    this.records.addHomework({
      studentId,
      subject: this.subject(),
      title: this.title().trim(),
      due: uaeTime(y ?? 0, (m ?? 1) - 1, d ?? 1, 18),
    });
    const student = this.studentRepo.getById(studentId);
    this.notice.show(
      this.i18n.t('تمت إضافة الواجب', 'Homework set'),
      student && studentName(student, this.i18n.lang()),
    );
    this.closed.emit();
  }
}
