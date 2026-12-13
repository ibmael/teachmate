import { TestBed } from '@angular/core/testing';

import { SettingsRepository } from './settings.repository';
import { LocalSettingsRepository } from './local-settings.repository';
import { DEFAULT_SETTINGS } from '../data/tutor-mock.data';

describe('LocalSettingsRepository', () => {
  let repo: SettingsRepository;

  const configure = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: SettingsRepository, useClass: LocalSettingsRepository }],
    });
    repo = TestBed.inject(SettingsRepository);
  };

  beforeEach(() => {
    localStorage.clear();
    configure();
  });

  it('starts from the sample settings', () => {
    expect(repo.get().teacherNameAr).toBe(DEFAULT_SETTINGS.teacherNameAr);
    expect(repo.get().defaultRate).toBe(DEFAULT_SETTINGS.defaultRate);
  });

  it('updates a field and keeps the rest', () => {
    const next = repo.update({ defaultRate: 900 });
    expect(next.defaultRate).toBe(900);
    expect(next.teacherNameAr).toBe(DEFAULT_SETTINGS.teacherNameAr);
  });

  it('merges per-student rates instead of replacing them', () => {
    repo.update({ rates: { hamdan: 850 } });
    repo.update({ rates: { maryam: 950 } });
    expect(repo.get().rates).toEqual({ hamdan: 850, maryam: 950 });
  });

  it('keeps the settings after a reload', () => {
    repo.update({ teacherNameEn: 'Ms. H. Elghandour', defaultRate: 1000 });
    configure();
    expect(repo.get().teacherNameEn).toBe('Ms. H. Elghandour');
    expect(repo.get().defaultRate).toBe(1000);
  });

  it('restores the defaults on reset', () => {
    repo.update({ defaultRate: 1200, rates: { hamdan: 900 } });
    repo.reset();
    expect(repo.get().defaultRate).toBe(DEFAULT_SETTINGS.defaultRate);
    expect(repo.get().rates).toEqual({});
  });
});
