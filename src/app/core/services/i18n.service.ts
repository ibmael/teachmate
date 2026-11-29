import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';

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

  private readInitialLang(): AppLang {
    try {
      return localStorage.getItem(LANG_STORAGE_KEY) === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  }
}
