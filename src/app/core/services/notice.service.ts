import { Injectable, signal } from '@angular/core';

export interface AppNotice {
  id: number;
  title: string;
  description?: string;
}

@Injectable({ providedIn: 'root' })
export class NoticeService {
  private nextId = 1;
  private timerId: ReturnType<typeof setTimeout> | null = null;

  readonly notice = signal<AppNotice | null>(null);

  show(title: string, description?: string): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
    }
    this.notice.set({ id: this.nextId++, title, description });
    this.timerId = setTimeout(() => {
      this.notice.set(null);
      this.timerId = null;
    }, 3500);
  }

  dismiss(): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.notice.set(null);
  }
}
