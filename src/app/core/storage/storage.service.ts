import { Injectable } from '@angular/core';

/**
 * The only place the app touches device storage.
 *
 * Everything is namespaced and every call is defensive: a browser in private
 * mode, a full quota or a corrupt value must never take a screen down, it just
 * falls back to what the caller passed in.
 */
const PREFIX = 'teachmate.v1.';

@Injectable({ providedIn: 'root' })
export class StorageService {
  read<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (raw === null) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  write(key: string, value: unknown): void {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // Storage can be unavailable or full; the app keeps working in memory.
    }
  }

  remove(key: string): void {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      // ignore
    }
  }

  /** Drops every key this app wrote, used by the reset action in settings. */
  clearAll(): void {
    try {
      const keys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(PREFIX)) keys.push(key);
      }
      for (const key of keys) localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }
}
