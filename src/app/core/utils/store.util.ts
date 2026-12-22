import { signal, type Signal } from '@angular/core';

/** Every key that belongs to the teacher's data (theme and language are device preferences). */
export const DATA_KEYS = [
  'ta-anchor',
  'ta-settings',
  'ta-students',
  'ta-lessons',
  'ta-payments',
  'ta-records',
  'ta-questions',
  'ta-worksheets',
] as const;

export type DataKey = (typeof DATA_KEYS)[number];

/** True once a write to browser storage has failed: changes will be lost on refresh. */
export const storageFailed = signal(false);

export interface Store<T> {
  readonly value: Signal<T>;
  update(fn: (current: T) => T): void;
}

export function readJson<T>(key: DataKey, isValid: (value: unknown) => boolean): T | undefined {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return undefined;
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? (parsed as T) : undefined;
  } catch {
    return undefined;
  }
}

export function writeJson(key: DataKey, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    storageFailed.set(false);
  } catch {
    storageFailed.set(true);
  }
}

/** A signal kept in localStorage, and in step with other tabs of the app. */
export function createStore<T>(
  key: DataKey,
  initial: () => T,
  isValid: (value: unknown) => boolean,
): Store<T> {
  const state = signal<T>(readJson<T>(key, isValid) ?? initial());

  window.addEventListener('storage', (event) => {
    if (event.key !== key) return;
    const next = readJson<T>(key, isValid);
    if (next !== undefined) state.set(next);
  });

  return {
    value: state.asReadonly(),
    update(fn) {
      state.update(fn);
      writeJson(key, state());
    },
  };
}

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

let anchor: number | null = null;

/**
 * The moment the app was first opened on this device. Sample history (lessons,
 * notes, scores, payments) is generated up to here; everything later is real use.
 */
export function anchorMs(): number {
  if (anchor === null) {
    const saved = readJson<number>('ta-anchor', (v) => typeof v === 'number' && Number.isFinite(v));
    anchor = saved ?? Date.now();
    if (saved === undefined) writeJson('ta-anchor', anchor);
  }
  return anchor;
}

/** Test hook: forget the cached anchor. */
export function resetAnchorCache(): void {
  anchor = null;
}
