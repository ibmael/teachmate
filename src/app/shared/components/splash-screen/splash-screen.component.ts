import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  output,
  signal,
} from '@angular/core';
import { LucideFlaskConical } from '@lucide/angular';

import { I18nService } from '../../../core/services/i18n.service';

const HOLD_DURATION_MS = 1250;
const EXIT_DURATION_MS = 300;

@Component({
  selector: 'app-splash-screen',
  imports: [LucideFlaskConical],
  templateUrl: './splash-screen.component.html',
  styleUrl: './splash-screen.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SplashScreenComponent {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly i18n = inject(I18nService);

  readonly dismissed = output<void>();

  protected readonly exiting = signal(false);

  constructor() {
    const exitTimer = setTimeout(() => {
      this.exiting.set(true);
    }, HOLD_DURATION_MS);

    const dismissTimer = setTimeout(() => {
      this.dismissed.emit();
    }, HOLD_DURATION_MS + EXIT_DURATION_MS);

    this.destroyRef.onDestroy(() => {
      clearTimeout(exitTimer);
      clearTimeout(dismissTimer);
    });
  }
}
