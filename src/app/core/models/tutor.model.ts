import type { Lang } from '../utils/format.util';

export type SubjectId = 'science' | 'chemistry' | 'physics' | 'biology' | 'geology';
export type Grade = 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type LessonStatus = 'done' | 'canceled' | 'upcoming' | 'live';
export type PaymentStatus = 'paid' | 'partial' | 'overdue' | 'pending';
export type PayMethod = 'instapay' | 'vodafone';

export interface Settings {
  teacherNameAr: string;
  teacherNameEn: string;
  whatsapp: string;
  photo: string;
  defaultRate: number;
  rates: Record<string, number>;
}

export interface Slot {
  day: number;
  hour: number;
  minute: number;
  duration: number;
  subject: SubjectId;
}

export interface Student {
  id: string;
  name: string;
  nameEn?: string;
  gender: 'm' | 'f';
  grade: Grade;
  subjects: SubjectId[];
  parent: { name: string; relation: string; phone: string };
  rate: number;
  slots: Slot[];
  followUp?: string;
  progress: number[];
  since?: number;
}

export interface Lesson {
  id: string;
  studentId: string;
  subject: SubjectId;
  start: number;
  duration: number;
  status: LessonStatus;
  topic: string;
}

export interface Payment {
  studentId: string;
  month: string;
  lessons: number;
  rate: number;
  amount: number;
  paid: number;
  status: PaymentStatus;
  dueMs: number;
  paidOnMs?: number;
  method?: PayMethod;
}

export interface UnpaidBalance extends Payment {
  balance: number;
}

export const TEACHER_TITLE: Record<Lang, string> = {
  ar: 'معلمة العلوم',
  en: 'Science Teacher',
};

export const SUBJECTS: Record<
  SubjectId,
  { id: SubjectId; name: string; nameEn: string; dot: string }
> = {
  chemistry: { id: 'chemistry', name: 'الكيمياء', nameEn: 'Chemistry', dot: 'bg-chem' },
  physics: { id: 'physics', name: 'الفيزياء', nameEn: 'Physics', dot: 'bg-phys' },
  biology: { id: 'biology', name: 'الأحياء', nameEn: 'Biology', dot: 'bg-bio' },
  geology: { id: 'geology', name: 'الجيولوجيا', nameEn: 'Geology', dot: 'bg-geo' },
  science: { id: 'science', name: 'العلوم', nameEn: 'Science', dot: 'bg-sci' },
};

export const SUBJECT_IDS: SubjectId[] = ['science', 'chemistry', 'physics', 'biology', 'geology'];
