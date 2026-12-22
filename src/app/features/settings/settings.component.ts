import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDownload, LucideRotateCcw, LucideSave, LucideTrash2, LucideUpload } from '@lucide/angular';

import { BackupService } from '../../core/services/backup.service';
import { I18nService } from '../../core/services/i18n.service';
import { NoticeService } from '../../core/services/notice.service';
import { SettingsService } from '../../core/services/settings.service';
import { ThemeService } from '../../core/services/theme.service';
import { dayKey } from '../../core/utils/format.util';
import { DialogComponent } from '../../shared/components/dialog/dialog.component';

type Replacement = { kind: 'restore'; text: string; name: string } | { kind: 'sample' } | { kind: 'empty' };

@Component({
  selector: 'app-settings',
  imports: [
    ReactiveFormsModule,
    DialogComponent,
    LucideDownload,
    LucideRotateCcw,
    LucideSave,
    LucideTrash2,
    LucideUpload,
  ],
  templateUrl: './settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly theme = inject(ThemeService);
  private readonly settings = inject(SettingsService);
  private readonly backup = inject(BackupService);
  private readonly notice = inject(NoticeService);

  protected readonly submitted = signal(false);
  /** A change that overwrites the stored data, waiting for confirmation. */
  protected readonly pending = signal<Replacement | null>(null);

  private readonly current = this.settings.settings();
  protected readonly form = inject(FormBuilder).nonNullable.group({
    teacherNameAr: [
      this.current.teacherNameAr,
      [Validators.required, Validators.pattern(/\S/), Validators.maxLength(60)],
    ],
    teacherNameEn: [this.current.teacherNameEn, Validators.maxLength(60)],
    whatsapp: [this.current.whatsapp, Validators.pattern(/^\+?[0-9][0-9 ]{7,17}$/)],
    defaultRate: [
      this.current.defaultRate,
      [Validators.required, Validators.min(100), Validators.max(20000)],
    ],
  });

  protected save(): void {
    this.submitted.set(true);
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    this.settings.update({
      teacherNameAr: v.teacherNameAr.trim(),
      teacherNameEn: v.teacherNameEn.trim(),
      whatsapp: v.whatsapp.trim(),
      defaultRate: Math.round(v.defaultRate),
    });
    this.notice.show(this.i18n.t('تم حفظ الإعدادات', 'Settings saved'));
  }

  protected exportBackup(): void {
    const url = URL.createObjectURL(new Blob([this.backup.export()], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `teacher-assistant-${dayKey(Date.now())}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url));
  }

  protected async chooseBackup(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (file) this.pending.set({ kind: 'restore', text: await file.text(), name: file.name });
  }

  protected confirmReplacement(): void {
    const change = this.pending();
    if (!change) return;
    const ok =
      change.kind === 'restore'
        ? this.backup.restore(change.text)
        : change.kind === 'sample'
          ? this.backup.resetToSample()
          : this.backup.startEmpty();
    this.pending.set(null);
    if (ok) {
      this.reload();
      return;
    }
    this.notice.show(
      this.i18n.t('لم يتغير شيء', 'Nothing was changed'),
      change.kind === 'restore'
        ? this.i18n.t('الملف ليس نسخة احتياطية صالحة.', 'The file is not a valid backup.')
        : this.i18n.t('تعذّر الحفظ في هذا المتصفح.', 'Could not save in this browser.'),
    );
  }

  /** Every service re-reads its data on load. */
  protected reload(): void {
    window.location.reload();
  }
}
