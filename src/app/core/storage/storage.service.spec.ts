import { TestBed } from '@angular/core/testing';

import { StorageService } from './storage.service';

describe('StorageService', () => {
  let storage: StorageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    storage = TestBed.inject(StorageService);
  });

  it('round-trips a value', () => {
    storage.write('demo', { a: 1, b: ['x'] });
    expect(storage.read('demo', null)).toEqual({ a: 1, b: ['x'] });
  });

  it('returns the fallback for a key it never wrote', () => {
    expect(storage.read('missing', 'fallback')).toBe('fallback');
  });

  it('returns the fallback when the stored value is not valid JSON', () => {
    localStorage.setItem('teachmate.v1.broken', '{not json');
    expect(storage.read('broken', [])).toEqual([]);
  });

  it('removes one key', () => {
    storage.write('one', 1);
    storage.remove('one');
    expect(storage.read('one', null)).toBeNull();
  });

  it('clears only its own keys', () => {
    storage.write('one', 1);
    storage.write('two', 2);
    localStorage.setItem('someone-else', 'keep me');
    storage.clearAll();
    expect(storage.read('one', null)).toBeNull();
    expect(storage.read('two', null)).toBeNull();
    expect(localStorage.getItem('someone-else')).toBe('keep me');
  });
});
