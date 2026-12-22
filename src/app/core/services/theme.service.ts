import { DOCUMENT } from '@angular/common';
import { ApplicationRef, Injectable, effect, inject, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'ta-theme';
const REVEAL_MS = 650;

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly appRef = inject(ApplicationRef);

  readonly theme = signal<ThemeMode>(this.readInitialTheme());

  private current: ViewTransition | null = null;
  /** The theme last asked for; `theme` follows a moment later, inside the transition. */
  private requested = this.theme();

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

  toggle(origin?: Element): void {
    this.setTheme(this.requested === 'dark' ? 'light' : 'dark', origin);
  }

  /** Changes the theme; the new colors spread over the page in a circle from `origin`. */
  setTheme(mode: ThemeMode, origin?: Element): void {
    if (mode === this.requested) return;
    this.requested = mode;
    const root = this.document.documentElement;
    const view = this.document.defaultView;
    if (
      !view ||
      typeof this.document.startViewTransition !== 'function' ||
      view.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      this.theme.set(mode);
      return;
    }

    const box = origin?.getBoundingClientRect();
    const x = box ? box.left + box.width / 2 : view.innerWidth / 2;
    const y = box ? box.top + box.height / 2 : view.innerHeight / 2;
    const radius = Math.hypot(Math.max(x, view.innerWidth - x), Math.max(y, view.innerHeight - y));

    root.classList.add('theme-reveal');
    const transition = this.document.startViewTransition(() => {
      this.theme.set(mode);
      // The browser captures the new page as soon as this returns.
      this.appRef.tick();
      root.classList.toggle('dark', mode === 'dark');
    });
    transition.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          {
            duration: REVEAL_MS,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            fill: 'both',
            pseudoElement: '::view-transition-new(root)',
          },
        ),
      )
      // Skipped, for example by a second click: the theme is applied all the same.
      .catch(() => undefined);
    void transition.finished.finally(() => {
      if (this.current === transition) root.classList.remove('theme-reveal');
    });
    this.current = transition;
  }

  private readInitialTheme(): ThemeMode {
    return this.document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  }
}
