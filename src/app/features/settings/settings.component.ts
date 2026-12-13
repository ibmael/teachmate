import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideCircleAlert,
  LucideDownload,
  LucideMoon,
  LucideRotateCcw,
  LucideSave,
  LucideSettings,
  LucideSun,
} from '@lucide/angular';

import { gradeLabel, studentName } from '../../core/data/tutor-mock.data';
import { QuestionRepository } from '../../core/repositories/question.repository';
import { LessonRepository } from '../../core/repositories/lesson.repository';
import { PaymentRepository } from '../../core/repositories/payment.repository';
import { SettingsRepository } from '../../core/repositories/settings.repository';
import { StudentRepository } from '../../core/repositories/student.repository';
import { I18nService } from '../../core/services/i18n.service';
import { NoticeService } from '../../core/services/notice.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-settings',
  imports: [
    ReactiveFormsModule,
    LucideCircleAlert,
    LucideDownload,
    LucideMoon,
    LucideRotateCcw,
    LucideSave,
    LucideSettings,
    LucideSun,
  ],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly settingsRepo = inject(SettingsRepository);
  private readonly studentRepo = inject(StudentRepository);
  private readonly paymentRepo = inject(PaymentRepository);
  private readonly questionRepo = inject(QuestionRepository);
  private readonly lessonRepo = inject(LessonRepository);
  private readonly notice = inject(NoticeService);
  protected readonly theme = inject(ThemeService);
  protected readonly i18n = inject(I18nService);

  protected readonly confirmReset = signal(false);
  protected readonly submitted = signal(false);

  protected readonly students = computed(() => this.studentRepo.students());
  protected readonly settings = computed(() => this.settingsRepo.settings());

  protected readonly form = this.fb.nonNullable.group({
    teacherNameAr: [this.settings().teacherNameAr, [Validators.required, Validators.minLength(2)]],
    teacherNameEn: [this.settings().teacherNameEn, [Validators.required, Validators.minLength(2)]],
    whatsapp: [this.settings().whatsapp, [Validators.required, Validators.pattern(/^\+?[0-9][0-9 ]{7,17}$/)]],
    defaultRate: [this.settings().defaultRate, [Validators.required, Validators.min(1)]],
  });

  /** A rate per student, empty means "use the default". */
  protected readonly rateDraft = signal<Record<string, number>>({});

  protected studentLabel(id: string): string {
    const student = this.students().find((s) => s.id === id);
    return student ? studentName(student, this.i18n.lang()) : id;
  }

  protected studentGrade(id: string): string {
    const student = this.students().find((s) => s.id === id);
    return student ? gradeLabel(student.grade, this.i18n.lang()) : '';
  }

  protected rateOf(id: string): number {
    return this.rateDraft()[id] ?? this.settings().rates[id] ?? this.settings().defaultRate;
  }

  protected setRate(id: string, value: string): void {
    const rate = Number(value);
    this.rateDraft.update((draft) => ({ ...draft, [id]: Number.isFinite(rate) && rate > 0 ? rate : 0 }));
  }

  protected save(): void {
    this.submitted.set(true);
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    const rates: Record<string, number> = { ...this.settings().rates };
    for (const [id, rate] of Object.entries(this.rateDraft())) {
      if (rate > 0) rates[id] = rate;
      else delete rates[id];
    }
    this.settingsRepo.update({ ...value, rates });
    this.submitted.set(false);
    this.notice.show(
      this.i18n.t('تم حفظ الإعدادات', 'Settings saved'),
      this.i18n.t('التغييرات ظاهرة على طول في كل الشاشات.', 'The changes are already showing across the app.'),
    );
  }

  protected resetSampleData(): void {
    this.studentRepo.reset();
    this.lessonRepo.reset();
    this.paymentRepo.reset();
    this.questionRepo.reset();
    this.settingsRepo.reset();
    this.rateDraft.set({});
    this.form.reset({
      teacherNameAr: this.settingsRepo.get().teacherNameAr,
      teacherNameEn: this.settingsRepo.get().teacherNameEn,
      whatsapp: this.settingsRepo.get().whatsapp,
      defaultRate: this.settingsRepo.get().defaultRate,
    });
    this.confirmReset.set(false);
    this.notice.show(
      this.i18n.t('رجعت البيانات التجريبية', 'Sample data restored'),
      this.i18n.t('الطلاب والحصص والمدفوعات والأسئلة بقوا زي الأول.', 'Students, lessons, payments and questions are back to the seed.'),
    );
  }

  /** A JSON copy of everything stored on the device. */
  protected exportData(): void {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings: this.settingsRepo.get(),
      students: this.studentRepo.getAll(),
      payments: this.paymentRepo.getAll(),
      questions: this.questionRepo.getAll(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `teachmate-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    this.notice.show(
      this.i18n.t('اتعمل ملف النسخة الاحتياطية', 'Backup exported'),
      this.i18n.t('ملف JSON فيه كل بيانات الجهاز.', 'A JSON file with everything stored on this device.'),
    );
  }
}
