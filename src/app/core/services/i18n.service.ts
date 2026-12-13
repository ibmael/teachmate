import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';

import {
  type TimeZoneId,
  dayName,
  fmtClock,
  fmtDate,
  fmtDayDate,
  fmtDayDateYear,
  fmtMoney,
  fmtMonthKey,
  fmtNumber,
  fmtTime,
} from '../utils/format.util';
import { tr } from '../utils/i18n-dict.util';

export type AppLang = 'ar' | 'en';
export type AppDir = 'rtl' | 'ltr';

const LANG_STORAGE_KEY = 'ta-lang';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly document = inject(DOCUMENT);

  readonly lang = signal<AppLang>(this.readInitialLang());
  readonly dir = computed<AppDir>(() => (this.lang() === 'ar' ? 'rtl' : 'ltr'));

  constructor() {
    effect(() => {
      const currentLang = this.lang();
      const currentDir = this.dir();
      this.document.documentElement.lang = currentLang;
      this.document.documentElement.dir = currentDir;
      try {
        localStorage.setItem(LANG_STORAGE_KEY, currentLang);
      } catch {
        // Storage may be unavailable in restricted environments.
      }
    });
  }

  setLang(next: AppLang): void {
    this.lang.set(next);
  }

  toggleLang(): void {
    this.lang.update((current) => (current === 'ar' ? 'en' : 'ar'));
  }

  t(ar: string, en: string): string {
    return this.lang() === 'en' ? en : ar;
  }

  d(s: string): string {
    return tr(s, this.lang());
  }

  time(ms: number, zone: TimeZoneId = 'uae'): string {
    return fmtTime(ms, zone, this.lang());
  }

  clock(ms: number, zone: TimeZoneId = 'uae'): string {
    return fmtClock(ms, zone, this.lang());
  }

  dayDate(ms: number): string {
    return fmtDayDate(ms, this.lang());
  }

  dayDateYear(ms: number): string {
    return fmtDayDateYear(ms, this.lang());
  }

  date(ms: number, withYear = false): string {
    return fmtDate(ms, withYear, this.lang());
  }

  month(key: string): string {
    return fmtMonthKey(key, this.lang());
  }

  money(n: number): string {
    return fmtMoney(n, this.lang());
  }

  num(n: number): string {
    return fmtNumber(n);
  }

  day(dow: number): string {
    return dayName(dow, this.lang());
  }

  private readInitialLang(): AppLang {
    try {
      return localStorage.getItem(LANG_STORAGE_KEY) === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  }
}
