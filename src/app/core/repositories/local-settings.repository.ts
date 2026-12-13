import { Injectable, inject, signal } from '@angular/core';

import { DEFAULT_SETTINGS } from '../data/tutor-mock.data';
import type { Settings } from '../models/tutor.model';
import { StorageService } from '../storage/storage.service';
import { SettingsRepository } from './settings.repository';

const KEY = 'settings';

@Injectable()
export class LocalSettingsRepository extends SettingsRepository {
  private readonly storage = inject(StorageService);

  private readonly state = signal<Settings>({
    ...DEFAULT_SETTINGS,
    ...this.storage.read<Partial<Settings>>(KEY, {}),
  });

  override readonly settings = this.state.asReadonly();

  override get(): Settings {
    return this.state();
  }

  override update(input: Partial<Settings>): Settings {
    const next: Settings = {
      ...this.state(),
      ...input,
      rates: { ...this.state().rates, ...(input.rates ?? {}) },
    };
    this.state.set(next);
    this.storage.write(KEY, next);
    return next;
  }

  override reset(): void {
    this.state.set({ ...DEFAULT_SETTINGS, rates: {} });
    this.storage.write(KEY, this.state());
  }
}
