import { Injectable, inject } from '@angular/core';

import { sampleHomework, sampleNote, todayStart } from '../data/tutor-mock.data';
import type { Homework, HomeworkMark, LessonNote, Student } from '../models/tutor.model';
import { ClockService } from '../services/clock.service';
import { newId, type Lang } from '../utils/format.util';
import { anchorMs, createStore, isRecord } from '../utils/store.util';
import { LessonRepository } from './lesson.repository';
import { RecordsRepository, type HomeworkInput, type NoteInput } from './records.repository';

const DAY = 86_400_000;

interface RecordsState {
  notes: Record<string, NoteInput>;
  homeworkStatus: Record<string, HomeworkMark>;
  homework: (HomeworkInput & { id: string })[];
  /** Keyed by `studentId|month`. */
  comments: Record<string, string>;
}

@Injectable()
export class MockRecordsRepository extends RecordsRepository {
  private readonly lessonRepo = inject(LessonRepository);
  private readonly clock = inject(ClockService);

  private readonly store = createStore<RecordsState>(
    'ta-records',
    () => ({ notes: {}, homeworkStatus: {}, homework: [], comments: {} }),
    isRecord,
  );

  override notes(
    student: Student,
    lang: Lang,
    from = todayStart(this.clock.minute()) - 35 * DAY,
    to = todayStart(this.clock.minute()) + 7 * DAY,
  ): LessonNote[] {
    const written = this.store.value().notes;
    return this.lessonRepo
      .getLessons(from, to)
      .filter(
        (l) => l.studentId === student.id && (l.status === 'done' || l.status === 'canceled'),
      )
      .reverse()
      .map((l): LessonNote => {
        const own = written[l.id];
        const isSample = !student.since && l.start < anchorMs() && !l.id.startsWith('one-off');
        const base = {
          id: l.id,
          date: l.start,
          subject: l.subject,
          topic: l.topic,
          canceled: l.status === 'canceled',
        };
        if (own) return { ...base, ...own };
        return { ...base, ...(isSample ? sampleNote(l, student, lang) : { text: '', rating: 0 }) };
      });
  }

  override saveNote(lessonId: string, note: NoteInput): void {
    this.store.update((s) => ({ ...s, notes: { ...s.notes, [lessonId]: note } }));
  }

  override homework(student: Student, lang: Lang): Homework[] {
    const { homework, homeworkStatus } = this.store.value();
    const now = this.clock.minute();
    const own = homework
      .filter((h) => h.studentId === student.id)
      .map((h): Homework => ({ ...h, status: h.due > now ? 'pending' : 'review', marked: false }));
    return [...own, ...sampleHomework(student, lang, now)]
      .map((h): Homework => {
        const mark = homeworkStatus[h.id];
        return mark ? { ...h, status: mark, marked: true } : h;
      })
      .sort((a, b) => b.due - a.due);
  }

  override addHomework(input: HomeworkInput): void {
    this.store.update((s) => ({
      ...s,
      homework: [...s.homework, { ...input, id: newId('hw') }],
    }));
  }

  override markHomework(id: string, mark: HomeworkMark): void {
    this.store.update((s) => ({ ...s, homeworkStatus: { ...s.homeworkStatus, [id]: mark } }));
  }

  override comment(studentId: string, month: string): string {
    return this.store.value().comments[`${studentId}|${month}`] ?? '';
  }

  override saveComment(studentId: string, month: string, text: string): void {
    this.store.update((s) => ({
      ...s,
      comments: { ...s.comments, [`${studentId}|${month}`]: text },
    }));
  }
}
