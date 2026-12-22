import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  output,
  signal,
} from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { studentName } from '../../../../core/data/tutor-mock.data';
import { LessonRepository } from '../../../../core/repositories/lesson.repository';
import { StudentRepository } from '../../../../core/repositories/student.repository';
import { I18nService } from '../../../../core/services/i18n.service';
import { SUBJECT_IDS, SUBJECTS, type SubjectId } from '../../../../core/models/tutor.model';
import { dayKey, uaeTime } from '../../../../core/utils/format.util';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';

@Component({
  selector: 'app-lesson-form-dialog',
  imports: [ReactiveFormsModule, DialogComponent],
  templateUrl: './lesson-form-dialog.component.html',
  styleUrl: './lesson-form-dialog.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LessonFormDialogComponent implements OnInit {
  readonly close = output<void>();
  readonly saved = output<void>();

  protected readonly i18n = inject(I18nService);
  private readonly lessonRepo = inject(LessonRepository);
  protected readonly studentRepo = inject(StudentRepository);
  private readonly fb = inject(FormBuilder);

  protected readonly SUBJECT_IDS = SUBJECT_IDS;
  protected readonly SUBJECTS = SUBJECTS;

  protected readonly submitted = signal(false);

  protected readonly form = this.fb.group({
    studentId: ['', Validators.required],
    subject:   ['', Validators.required],
    date:      ['', Validators.required],
    time:      ['', Validators.required],
    duration:  [60, [Validators.required, Validators.min(15)]],
  });

  private readonly studentId = signal('');

  /** Subjects for the currently selected student. */
  protected readonly availableSubjects = computed(() => {
    const id = this.studentId();
    if (!id) return SUBJECT_IDS;
    const s = this.studentRepo.getById(id);
    return s?.subjects ?? SUBJECT_IDS;
  });

  protected readonly students = computed(() => this.studentRepo.students());

  ngOnInit(): void {
    // Pre-fill date to today (UAE date in YYYY-MM-DD)
    this.form.patchValue({ date: dayKey(Date.now()), time: '16:00' });
  }

  protected studentName(id: string): string {
    const s = this.studentRepo.getById(id);
    if (!s) return id;
    return studentName(s, this.i18n.lang());
  }

  protected subjectLabel(id: SubjectId): string {
    return this.i18n.lang() === 'en' ? SUBJECTS[id].nameEn : SUBJECTS[id].name;
  }

  protected get f() { return this.form.controls; }

  protected onStudentChange(): void {
    this.studentId.set(this.f.studentId.value ?? '');
    // Reset subject if the new student doesn't offer the selected one
    const subs = this.availableSubjects();
    const cur  = this.f.subject.value as SubjectId;
    if (cur && !subs.includes(cur)) {
      this.f.subject.setValue('');
    }
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form.invalid) return;

    const v = this.form.getRawValue();
    const [y, m, d] = (v.date ?? '').split('-').map(Number);
    const [h, min]  = (v.time ?? '').split(':').map(Number);

    if (!y || !m || !d || h === undefined || min === undefined) return;

    const startMs = uaeTime(y, m - 1, d, h, min);

    this.lessonRepo.addLesson({
      studentId: v.studentId!,
      subject:   v.subject as SubjectId,
      startMs,
      duration:  Number(v.duration),
    });

    this.saved.emit();
  }
}
