import { Injectable, inject, signal } from '@angular/core';

import {
  INITIAL_STUDENTS,
  homeworkForStudent,
  notesForStudent,
  todayStart,
} from '../data/tutor-mock.data';
import type {
  Homework,
  HomeworkMark,
  HomeworkStatus,
  LessonNote,
  Student,
  SubjectId,
} from '../models/tutor.model';
import { ClockService } from '../services/clock.service';
import { StorageService } from '../storage/storage.service';
import type { Lang } from '../utils/format.util';
import { LessonRepository } from './lesson.repository';
import { RecordsRepository, type CreateHomeworkInput } from './records.repository';

export const RECORDS_KEY = 'records';
const DAY = 86_400_000;
/** Lessons without a note drop off the log after this; lessons with one stay for a year. */
const RECENT = 35 * DAY;

interface StoredNote {
  text: string;
  /** Only on sample notes; what the tutor writes is shown as written. */
  textEn?: string;
  rating: number;
}

interface StoredHomework {
  id: string;
  studentId: string;
  subject: SubjectId;
  title: string;
  titleEn?: string;
  due: number;
  mark?: HomeworkMark;
}

interface Records {
  notes: Record<string, StoredNote>;
  homework: StoredHomework[];
}

/** Sample notes and homework, written out once so they keep their dates and marks. */
function seed(): Records {
  const notes: Record<string, StoredNote> = {};
  const homework: StoredHomework[] = [];
  for (const student of INITIAL_STUDENTS) {
    const notesEn = new Map(notesForStudent(student, 'en').map((n) => [n.id, n.text]));
    for (const n of notesForStudent(student, 'ar')) {
      notes[n.id] = { text: n.text, textEn: notesEn.get(n.id), rating: n.canceled ? 0 : n.rating };
    }
    const homeworkEn = homeworkForStudent(student, 'en');
    homeworkForStudent(student, 'ar').forEach((h, i) => {
      const mark = h.status === 'pending' || h.status === 'review' ? undefined : h.status;
      homework.push({
        id: h.id,
        studentId: h.studentId,
        subject: h.subject,
        title: h.title,
        titleEn: homeworkEn[i]?.title,
        due: h.due,
        ...(mark && { mark }),
      });
    });
  }
  return { notes, homework };
}

@Injectable()
export class LocalRecordsRepository extends RecordsRepository {
  private readonly storage = inject(StorageService);
  private readonly lessonRepo = inject(LessonRepository);
  private readonly clock = inject(ClockService);

  private readonly state = signal<Records>(this.load());

  override notesFor(student: Student, lang: Lang): LessonNote[] {
    const now = this.clock.minute();
    const today = todayStart(now);
    const { notes } = this.state();
    return this.lessonRepo
      .getLessons(today - 365 * DAY, today + 7 * DAY)
      .filter((l) => l.studentId === student.id && (l.status === 'done' || l.status === 'canceled'))
      .filter((l) => l.start >= today - RECENT || notes[l.id])
      .reverse()
      .map((l) => {
        const note = notes[l.id];
        return {
          id: l.id,
          date: l.start,
          subject: l.subject,
          topic: l.topic,
          text: (lang === 'en' ? note?.textEn : undefined) ?? note?.text ?? '',
          rating: note?.rating ?? 0,
          canceled: l.status === 'canceled',
        };
      });
  }

  override saveNote(lessonId: string, text: string, rating: number): void {
    this.update((r) => ({ ...r, notes: { ...r.notes, [lessonId]: { text, rating } } }));
  }

  override homeworkFor(studentId: string, lang: Lang): Homework[] {
    const now = this.clock.minute();
    return this.state()
      .homework.filter((h) => h.studentId === studentId)
      .sort((a, b) => b.due - a.due)
      .map((h) => {
        const status: HomeworkStatus = h.mark ?? (h.due > now ? 'pending' : 'review');
        return {
          id: h.id,
          studentId: h.studentId,
          subject: h.subject,
          title: (lang === 'en' ? h.titleEn : undefined) ?? h.title,
          due: h.due,
          status,
          marked: Boolean(h.mark),
        };
      });
  }

  override addHomework(input: CreateHomeworkInput): void {
    const id = `hw-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    this.update((r) => ({ ...r, homework: [...r.homework, { ...input, id }] }));
  }

  override markHomework(id: string, mark: HomeworkMark | null): void {
    this.update((r) => ({
      ...r,
      homework: r.homework.map((h) => (h.id === id ? { ...h, mark: mark ?? undefined } : h)),
    }));
  }

  override deleteHomework(id: string): void {
    this.update((r) => ({ ...r, homework: r.homework.filter((h) => h.id !== id) }));
  }

  override reset(): void {
    this.update(seed);
  }

  private load(): Records {
    const stored = this.storage.read<Records | null>(RECORDS_KEY, null);
    if (stored) return stored;
    const fresh = seed();
    this.storage.write(RECORDS_KEY, fresh);
    return fresh;
  }

  private update(change: (records: Records) => Records): void {
    this.state.update(change);
    this.storage.write(RECORDS_KEY, this.state());
  }
}
