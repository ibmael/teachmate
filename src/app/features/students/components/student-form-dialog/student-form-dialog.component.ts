import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  LucideCheck,
  LucidePlus,
  LucideSave,
  LucideTrash2,
  LucideUserPlus,
} from '@lucide/angular';

import { subjectName } from '../../../../core/data/tutor-mock.data';
import {
  CURRICULA,
  EMIRATES,
  GRADES,
  PARENT_RELATIONS,
  SUBJECTS,
  SUBJECT_IDS,
  TEACH_LANGS,
  type Grade,
  type Slot,
  type Student,
  type SubjectId,
  type TeachLang,
} from '../../../../core/models/tutor.model';
import { StudentRepository } from '../../../../core/repositories/student.repository';
import { I18nService } from '../../../../core/services/i18n.service';
import { NoticeService } from '../../../../core/services/notice.service';
import { SettingsService } from '../../../../core/services/settings.service';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';

const PHONE_REGEX = /^\+?[0-9][0-9 ]{7,17}$/;
const splitList = (text: string): string[] =>
  text
    .split(/[,،\n]/)
    .map((x) => x.trim())
    .filter(Boolean);
const DAYS = [6, 0, 1, 2, 3, 4, 5] as const;

type SlotFormGroup = FormGroup<{
  day: FormControl<number>;
  time: FormControl<string>;
  duration: FormControl<number>;
  subject: FormControl<SubjectId>;
}>;

@Component({
  selector: 'app-student-form-dialog',
  imports: [
    ReactiveFormsModule,
    DialogComponent,
    LucideUserPlus,
    LucideSave,
    LucideCheck,
    LucidePlus,
    LucideTrash2,
  ],
  templateUrl: './student-form-dialog.component.html',
  styleUrl: './student-form-dialog.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudentFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly studentRepo = inject(StudentRepository);
  private readonly noticeService = inject(NoticeService);
  private readonly settings = inject(SettingsService);
  protected readonly i18n = inject(I18nService);

  readonly open = input<boolean>(false);
  readonly student = input<Student | null>(null);

  readonly closed = output<void>();
  readonly saved = output<Student>();

  protected readonly submitted = signal(false);
  protected readonly isEditMode = computed(() => this.student() !== null);

  protected readonly grades = GRADES;
  protected readonly curricula = CURRICULA;
  protected readonly emirates = EMIRATES;
  protected readonly teachLangs = TEACH_LANGS;
  protected readonly subjectIds = SUBJECT_IDS;
  protected readonly subjectsMeta = SUBJECTS;
  protected readonly parentRelations = PARENT_RELATIONS;
  protected readonly days = DAYS;
  protected readonly durations = [45, 60, 90, 120] as const;

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    nameEn: ['', [Validators.maxLength(60)]],
    gender: ['m' as 'm' | 'f', Validators.required],
    grade: [10 as Grade, Validators.required],
    school: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    curriculum: [CURRICULA[0] as string, Validators.required],
    emirate: [EMIRATES[0] as string, Validators.required],
    teachLang: ['ar' as TeachLang, Validators.required],
    rate: [
      this.settings.settings().defaultRate,
      [Validators.required, Validators.min(100), Validators.max(20000)],
    ],
    subjects: [['chemistry'] as SubjectId[]],
    parentName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    parentPhone: ['', [Validators.required, Validators.pattern(PHONE_REGEX)]],
    parentRelation: ['الأب' as string, Validators.required],
    weakPoints: [''],
    strengths: [''],
    followUp: ['', Validators.maxLength(200)],
    slots: this.fb.array<SlotFormGroup>([]),
  });

  constructor() {
    effect(() => {
      if (this.open()) {
        this.resetForm(this.student());
      }
    });
  }

  get slotsArray(): FormArray<SlotFormGroup> {
    return this.form.controls.slots;
  }

  get selectedSubjects(): SubjectId[] {
    return this.form.controls.subjects.value;
  }

  protected close(): void {
    this.closed.emit();
  }

  protected setGender(gender: 'm' | 'f'): void {
    this.form.controls.gender.setValue(gender);
  }

  protected setTeachLang(lang: TeachLang): void {
    this.form.controls.teachLang.setValue(lang);
  }

  protected toggleSubject(id: SubjectId): void {
    const current = this.selectedSubjects;
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    this.form.controls.subjects.setValue(next);

    if (next.length > 0) {
      for (const ctrl of this.slotsArray.controls) {
        if (!next.includes(ctrl.controls.subject.value)) {
          ctrl.controls.subject.setValue(next[0]);
        }
      }
    }
  }

  protected hasSubject(id: SubjectId): boolean {
    return this.selectedSubjects.includes(id);
  }

  protected getSubjectLabel(id: SubjectId): string {
    return subjectName(id, this.i18n.lang());
  }

  protected addSlot(): void {
    if (this.slotsArray.length >= 3) return;
    const defaultSubject = this.selectedSubjects[0] ?? 'chemistry';
    this.slotsArray.push(
      this.createSlotGroup({
        day: 4,
        hour: 17,
        minute: 0,
        duration: 60,
        subject: defaultSubject,
      }),
    );
  }

  protected removeSlot(index: number): void {
    if (this.slotsArray.length <= 1) return;
    this.slotsArray.removeAt(index);
  }

  protected availableSlotSubjects(): SubjectId[] {
    return this.selectedSubjects.length > 0 ? this.selectedSubjects : SUBJECT_IDS;
  }

  protected fieldError(controlName: keyof typeof this.form.controls): string | null {
    const ctrl = this.form.controls[controlName];
    if (!this.submitted() && !ctrl.touched) return null;
    if (!ctrl.errors) return null;

    switch (controlName) {
      case 'name':
        return this.i18n.t(
          'اكتبي اسم الطالب (2–60 حرفًا)',
          "Enter the student's name (2–60 characters)",
        );
      case 'nameEn':
        return this.i18n.t('الاسم بالإنجليزية أطول من اللازم', 'English name is too long');
      case 'school':
        return this.i18n.t('اكتبي اسم المدرسة', 'Enter the school');
      case 'parentName':
        return this.i18n.t('اكتبي اسم ولي الأمر', "Enter the parent's name");
      case 'parentPhone':
        return this.i18n.t('رقم الهاتف غير صحيح', 'Invalid phone number');
      case 'rate':
        return this.i18n.t(
          'السعر بين 100 و20,000 ج.م',
          'Price must be between EGP 100 and 20,000',
        );
      default:
        return null;
    }
  }

  protected subjectsError(): string | null {
    if (!this.submitted()) return null;
    return this.selectedSubjects.length === 0
      ? this.i18n.t('اختاري مادة واحدة على الأقل', 'Pick at least one subject')
      : null;
  }

  protected onSubmit(): void {
    this.submitted.set(true);
    if (this.form.invalid || this.selectedSubjects.length === 0) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const slots: Slot[] = raw.slots.map((s) => {
      const [hStr, mStr] = s.time.split(':');
      const hour = Number(hStr);
      const minute = Number(mStr);
      return {
        day: Number(s.day),
        hour: Number.isFinite(hour) ? hour : 17,
        minute: Number.isFinite(minute) ? minute : 0,
        duration: Number(s.duration),
        subject: s.subject,
      };
    });

    const trimmedName = raw.name.trim();
    const trimmedNameEn = raw.nameEn.trim();
    const payload = {
      name: trimmedName,
      ...(trimmedNameEn ? { nameEn: trimmedNameEn } : { nameEn: undefined }),
      gender: raw.gender,
      grade: Number(raw.grade) as Grade,
      school: raw.school.trim(),
      curriculum: raw.curriculum,
      emirate: raw.emirate,
      teachLang: raw.teachLang,
      rate: Math.round(Number(raw.rate)),
      subjects: [...raw.subjects],
      parent: {
        name: raw.parentName.trim(),
        phone: raw.parentPhone.trim(),
        relation: raw.parentRelation,
      },
      slots,
      weakPoints: splitList(raw.weakPoints),
      strengths: splitList(raw.strengths),
      followUp: raw.followUp.trim() || undefined,
    };

    const existing = this.student();
    if (existing) {
      const updated = this.studentRepo.update(existing.id, payload);
      if (updated) {
        this.noticeService.show(
          this.i18n.t(`تم تحديث بيانات ${updated.name}`, `${updated.nameEn || updated.name} updated`),
        );
        this.saved.emit(updated);
      }
      this.close();
      return;
    }

    const created = this.studentRepo.create(payload);
    this.noticeService.show(
      this.i18n.t(`تمت إضافة ${created.name}`, `${created.nameEn || created.name} added`),
    );
    this.saved.emit(created);
    this.close();
  }

  private resetForm(student: Student | null): void {
    this.submitted.set(false);
    this.slotsArray.clear();

    if (student) {
      this.form.reset({
        name: student.name,
        nameEn: student.nameEn ?? '',
        gender: student.gender,
        grade: student.grade,
        school: student.school,
        curriculum: student.curriculum,
        emirate: student.emirate,
        teachLang: student.teachLang ?? 'ar',
        rate: student.rate,
        subjects: [...student.subjects],
        parentName: student.parent.name,
        parentPhone: student.parent.phone,
        parentRelation: student.parent.relation,
        weakPoints: student.weakPoints.join('، '),
        strengths: student.strengths.join('، '),
        followUp: student.followUp ?? '',
      });
      const slots = student.slots.length
        ? student.slots
        : [{ day: 1, hour: 17, minute: 0, duration: 60, subject: student.subjects[0] ?? 'chemistry' }];
      for (const slot of slots) {
        this.slotsArray.push(this.createSlotGroup(slot));
      }
    } else {
      this.form.reset({
        name: '',
        nameEn: '',
        gender: 'm',
        grade: 10,
        school: '',
        curriculum: CURRICULA[0],
        emirate: EMIRATES[0],
        teachLang: 'ar',
        rate: untracked(this.settings.settings).defaultRate,
        subjects: ['chemistry'],
        parentName: '',
        parentPhone: '',
        parentRelation: 'الأب',
        weakPoints: '',
        strengths: '',
        followUp: '',
      });
      this.slotsArray.push(
        this.createSlotGroup({
          day: 1,
          hour: 17,
          minute: 0,
          duration: 60,
          subject: 'chemistry',
        }),
      );
    }
  }

  private createSlotGroup(slot: Slot): SlotFormGroup {
    const time = `${String(slot.hour).padStart(2, '0')}:${String(slot.minute).padStart(2, '0')}`;
    return this.fb.nonNullable.group({
      day: [slot.day],
      time: [time],
      duration: [slot.duration],
      subject: [slot.subject],
    });
  }
}
