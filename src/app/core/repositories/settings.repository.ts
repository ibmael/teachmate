import type { Signal } from '@angular/core';

import type { Settings } from '../models/tutor.model';

export abstract class SettingsRepository {
  abstract readonly settings: Signal<Settings>;
  abstract get(): Settings;
  abstract update(input: Partial<Settings>): Settings;
  abstract reset(): void;
}
