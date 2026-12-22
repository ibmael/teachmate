import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';

import { I18nService } from './i18n.service';

@Injectable({ providedIn: 'root' })
export class ClockService {
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject(I18nService);

  readonly now = signal<number>(Date.now());

  /** Changes once a minute: enough for lesson status and bills, without recomputing every second. */
  readonly minute = computed(() => Math.floor(this.now() / 60_000) * 60_000);

  readonly cairoDate = computed(() => {
    const locale = this.i18n.lang() === 'en' ? 'en-US' : 'ar-EG';
    return new Intl.DateTimeFormat(locale, {
      timeZone: 'Africa/Cairo',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(this.now());
  });

  readonly cairoTime = computed(() => this.formatTime('Africa/Cairo'));

  readonly dubaiTime = computed(() => this.formatTime('Asia/Dubai'));

  constructor() {
    const id = setInterval(() => {
      this.now.set(Date.now());
    }, 1000);
    this.destroyRef.onDestroy(() => clearInterval(id));
  }

  private formatTime(timeZone: 'Africa/Cairo' | 'Asia/Dubai'): string {
    const locale = this.i18n.lang() === 'en' ? 'en-US' : 'ar-EG';
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(this.now());
  }
}
