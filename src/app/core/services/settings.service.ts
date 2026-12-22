import { Injectable } from '@angular/core';

import { DEFAULT_SETTINGS } from '../data/tutor-mock.data';
import type { Settings } from '../models/tutor.model';
import { createStore, isRecord } from '../utils/store.util';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly store = createStore<Settings>('ta-settings', () => DEFAULT_SETTINGS, isRecord);

  readonly settings = this.store.value;

  update(patch: Partial<Settings>): void {
    this.store.update((s) => ({ ...s, ...patch }));
  }
}
