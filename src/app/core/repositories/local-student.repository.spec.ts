import { TestBed } from '@angular/core/testing';

import { CURRENT_MONTH, INITIAL_STUDENTS, todayStart } from '../data/tutor-mock.data';
import { StudentRepository } from './student.repository';
import { LocalStudentRepository } from './local-student.repository';

describe('LocalStudentRepository', () => {
  let repo: StudentRepository;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [{ provide: StudentRepository, useClass: LocalStudentRepository }],
    });
    repo = TestBed.inject(StudentRepository);
  });

  it('starts from the sample students', () => {
    expect(repo.getAll()).toHaveLength(INITIAL_STUDENTS.length);
    expect(repo.getById('hamdan')?.name).toBeTruthy();
    expect(repo.getById('nobody')).toBeUndefined();
  });

  it('creates a student with sensible defaults', () => {
    const created = repo.create({
      name: 'طالب جديد',
      gender: 'm',
      grade: 9,
      school: 'مدرسة',
      curriculum: 'الأمريكي',
      emirate: 'دبي',
      subjects: ['science'],
      parent: { name: 'ولي الأمر', relation: 'الأب', phone: '+971 50 000 0099' },
      rate: 700,
      slots: [{ day: 0, hour: 16, minute: 0, duration: 60, subject: 'science' }],
    });

    expect(created.id).toBeTruthy();
    expect(created.startedAt).toBe(CURRENT_MONTH);
    expect(created.progress).toEqual([0, 0, 0, 0, 0, 0]);
    expect(created.attendance).toBe(100);
    expect(created.since).toBe(todayStart());
    expect(repo.getAll()[0]).toEqual(created);
    expect(repo.students()).toHaveLength(INITIAL_STUDENTS.length + 1);
  });

  it('updates fields and merges the parent without dropping the rest', () => {
    const before = repo.getById('hamdan')!;
    const updated = repo.update('hamdan', {
      rate: 900,
      parent: { ...before.parent, phone: '+971 50 000 0042' },
    });

    expect(updated?.rate).toBe(900);
    expect(updated?.parent.phone).toBe('+971 50 000 0042');
    expect(updated?.parent.name).toBe(before.parent.name);
    expect(updated?.name).toBe(before.name);
    expect(repo.getById('hamdan')?.rate).toBe(900);
  });

  it('returns undefined when updating an unknown student', () => {
    expect(repo.update('nobody', { rate: 1 })).toBeUndefined();
  });

  it('deletes a student and reports whether anything was removed', () => {
    const count = repo.getAll().length;
    expect(repo.delete('hamdan')).toBe(true);
    expect(repo.getAll()).toHaveLength(count - 1);
    expect(repo.getById('hamdan')).toBeUndefined();
    expect(repo.delete('hamdan')).toBe(false);
  });
});
