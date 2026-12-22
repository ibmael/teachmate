import { TestBed } from '@angular/core/testing';

import { appConfig } from '../../app.config';
import { INITIAL_STUDENTS, todayStart } from '../data/tutor-mock.data';
import { BackupService } from '../services/backup.service';
import { LessonRepository } from './lesson.repository';
import { RecordsRepository } from './records.repository';
import { StudentRepository } from './student.repository';

const DAY = 86_400_000;

function start() {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: appConfig.providers });
  return {
    records: TestBed.inject(RecordsRepository),
    lessons: TestBed.inject(LessonRepository),
    students: TestBed.inject(StudentRepository),
    backup: TestBed.inject(BackupService),
  };
}

describe('LocalRecordsRepository', () => {
  const student = INITIAL_STUDENTS[0]!;
  let app: ReturnType<typeof start>;

  beforeEach(() => {
    localStorage.clear();
    app = start();
  });

  it('seeds the sample notes in both languages', () => {
    const ar = app.records.notesFor(student, 'ar').find((n) => !n.canceled)!;
    const en = app.records.notesFor(student, 'en').find((n) => n.id === ar.id)!;
    expect(ar.text).not.toBe('');
    expect(en.text).not.toBe(ar.text);
  });

  it('keeps a note after a reload', () => {
    const note = app.records.notesFor(student, 'ar').find((n) => !n.canceled)!;
    app.records.saveNote(note.id, 'ملاحظتي', 4);
    const again = start().records.notesFor(student, 'en').find((n) => n.id === note.id);
    expect(again).toMatchObject({ text: 'ملاحظتي', rating: 4 });
  });

  it('gives a one-off past lesson an empty note, not an invented one', () => {
    app.lessons.addLesson({ studentId: student.id, subject: 'physics', startMs: todayStart() - DAY, duration: 60 });
    const note = app.records.notesFor(student, 'ar').find((n) => n.id.startsWith('one-off'));
    expect(note).toMatchObject({ text: '', rating: 0 });
  });

  it('adds, marks, unmarks and deletes homework', () => {
    const find = () => app.records.homeworkFor(student.id, 'ar').find((h) => h.title === 'مسائل');
    app.records.addHomework({ studentId: student.id, subject: 'physics', title: 'مسائل', due: Date.now() - DAY });
    expect(find()!.status).toBe('review');
    app.records.markHomework(find()!.id, 'partial');
    expect(find()).toMatchObject({ status: 'partial', marked: true });
    app.records.markHomework(find()!.id, null);
    expect(find()!.status).toBe('review');
    app.records.deleteHomework(find()!.id);
    expect(find()).toBeUndefined();
  });

  it('brings a canceled lesson back', () => {
    const from = todayStart() + 14 * DAY;
    const status = () => app.lessons.getLessons(from, from + 7 * DAY)[0]!;
    const { id } = status();
    app.lessons.cancelLesson(id);
    expect(status().status).toBe('canceled');
    app.lessons.restoreLesson(id);
    expect(status()).toMatchObject({ id, status: 'upcoming' });
  });

  it('restores a backup with notes, homework and lesson changes', () => {
    const note = app.records.notesFor(student, 'ar').find((n) => !n.canceled)!;
    app.records.saveNote(note.id, 'من النسخة', 2);
    app.lessons.cancelLesson(note.id);
    app.students.delete('maryam');
    const file = app.backup.create();

    localStorage.clear();
    app = start();
    expect(app.students.getById('maryam')).toBeDefined();
    app.backup.restore(app.backup.parse(file)!);

    app = start();
    expect(app.students.getById('maryam')).toBeUndefined();
    expect(app.records.notesFor(student, 'ar').find((n) => n.id === note.id)).toMatchObject({
      text: 'من النسخة',
      canceled: true,
    });
  });

  it('refuses files that are not a backup', () => {
    for (const text of ['', '[]', '{}', '{"settings":{},"students":[{"id":1}]}', '{"settings":{},"students":{}}']) {
      expect(app.backup.parse(text)).toBeNull();
    }
  });
});
