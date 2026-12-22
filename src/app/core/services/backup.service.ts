import { Injectable } from '@angular/core';

import { DATA_KEYS, isRecord, type DataKey } from '../utils/store.util';

const APP_ID = 'tutor-angular';

const isObjectList = (v: unknown) =>
  Array.isArray(v) && v.every((x) => isRecord(x) && typeof x['id'] === 'string');

const VALIDATORS: Record<DataKey, (v: unknown) => boolean> = {
  'ta-anchor': (v) => typeof v === 'number' && Number.isFinite(v),
  'ta-settings': isRecord,
  'ta-students': (v) =>
    isObjectList(v) &&
    (v as Record<string, unknown>[]).every(
      (s) =>
        typeof s['name'] === 'string' &&
        Array.isArray(s['slots']) &&
        Array.isArray(s['subjects']) &&
        Array.isArray(s['progress']) &&
        isRecord(s['parent']),
    ),
  'ta-lessons': (v) => isRecord(v) && isRecord(v['status']) && isObjectList(v['added']),
  'ta-payments': isObjectList,
  'ta-records': (v) =>
    isRecord(v) &&
    isRecord(v['notes']) &&
    isRecord(v['homeworkStatus']) &&
    isObjectList(v['homework']) &&
    isRecord(v['comments']),
  'ta-questions': isObjectList,
  'ta-worksheets': isObjectList,
};

/** Export, restore and reset of everything stored on this device. Callers reload the page afterwards. */
@Injectable({ providedIn: 'root' })
export class BackupService {
  export(): string {
    const data: Record<string, unknown> = {};
    for (const key of DATA_KEYS) {
      const raw = localStorage.getItem(key);
      if (raw !== null) data[key] = JSON.parse(raw);
    }
    return JSON.stringify({ app: APP_ID, version: 1, exportedAt: Date.now(), data }, null, 2);
  }

  /** Returns false, changing nothing, when the text is not a valid backup. */
  restore(text: string): boolean {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return false;
    }
    if (!isRecord(parsed) || parsed['app'] !== APP_ID || !isRecord(parsed['data'])) return false;
    const data = parsed['data'];
    const keys = DATA_KEYS.filter((k) => k in data);
    if (!keys.length || !keys.every((k) => VALIDATORS[k](data[k]))) return false;
    return this.replaceAll(Object.fromEntries(keys.map((k) => [k, data[k]])));
  }

  /** Back to the sample data. */
  resetToSample(): boolean {
    return this.replaceAll({});
  }

  /** No students, lessons or payments; settings and own questions are kept. */
  startEmpty(): boolean {
    const keep: Record<string, unknown> = {};
    for (const key of ['ta-settings', 'ta-questions'] as const) {
      const raw = localStorage.getItem(key);
      if (raw !== null) keep[key] = JSON.parse(raw);
    }
    return this.replaceAll({
      ...keep,
      'ta-anchor': Date.now(),
      'ta-students': [],
      'ta-payments': [],
    });
  }

  private replaceAll(next: Record<string, unknown>): boolean {
    const previous = DATA_KEYS.map((k) => [k, localStorage.getItem(k)] as const);
    try {
      for (const key of DATA_KEYS) localStorage.removeItem(key);
      for (const [key, value] of Object.entries(next)) {
        localStorage.setItem(key, JSON.stringify(value));
      }
      return true;
    } catch {
      for (const [key, raw] of previous) {
        if (raw === null) localStorage.removeItem(key);
        else localStorage.setItem(key, raw);
      }
      return false;
    }
  }
}
