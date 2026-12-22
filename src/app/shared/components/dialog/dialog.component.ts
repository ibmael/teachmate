import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { LucideX } from '@lucide/angular';

import { I18nService } from '../../../core/services/i18n.service';

/**
 * The one popup frame of the app: a sheet from the bottom on phones, a centered card on
 * larger screens. Render it only while it is open. Styles are in styles.css (`.dialog`).
 *
 * It is a native modal, so it covers the whole screen wherever it is rendered, and the
 * browser keeps focus inside. Put the buttons in an element with class `dialog-actions`.
 */
@Component({
  selector: 'app-dialog',
  imports: [LucideX],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'dialog-host', 'animate.leave': 'dialog-leave' },
  template: `
    <dialog
      #dialog
      class="dialog"
      tabindex="-1"
      [class.dialog-sm]="size() === 'sm'"
      [class.dialog-lg]="size() === 'lg'"
      [attr.aria-label]="heading()"
      (cancel)="$event.preventDefault(); closed.emit()"
      (close)="closed.emit()"
      (mousedown)="onBackdrop($event)"
    >
      <div class="dialog-panel">
        <span class="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-border sm:hidden"></span>
        <header class="flex shrink-0 items-start justify-between gap-3 px-5 pt-3 pb-4 sm:px-6 sm:pt-5">
          <div class="min-w-0 pt-1">
            <h2 class="text-lg leading-snug font-bold">{{ heading() }}</h2>
            @if (description()) {
              <p class="mt-1 text-sm text-muted-foreground">{{ description() }}</p>
            }
          </div>
          <button
            type="button"
            class="btn-icon -me-2 rounded-full!"
            (click)="closed.emit()"
            [attr.aria-label]="i18n.t('إغلاق', 'Close')"
          >
            <svg lucideX class="size-4" [strokeWidth]="2"></svg>
          </button>
        </header>
        <div class="dialog-body"><ng-content /></div>
      </div>
    </dialog>
  `,
})
export class DialogComponent {
  protected readonly i18n = inject(I18nService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly heading = input.required<string>();
  readonly description = input('');
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly closed = output<void>();

  constructor() {
    afterNextRender(() => {
      const dialog = this.dialog().nativeElement;
      dialog.showModal();
      // Not the close button, which the browser would pick and draw a ring around.
      dialog.focus();
    });
  }

  /** The panel covers the dialog, so only the backdrop hits the element itself. */
  protected onBackdrop(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.closed.emit();
  }
}
