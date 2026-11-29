import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'ta-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  readonly theme = signal<ThemeMode>(this.readInitialTheme());

  constructor() {
    effect(() => {
      const current = this.theme();
      this.document.documentElement.classList.toggle('dark', current === 'dark');
      try {
        localStorage.setItem(THEME_STORAGE_KEY, current);
      } catch {
        // Storage may be unavailable in restricted environments.
      }
    });
  }

  toggle(): void {
    this.theme.update((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  setTheme(mode: ThemeMode): void {
    this.theme.set(mode);
  }

  private readInitialTheme(): ThemeMode {
    return this.document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  }
}
