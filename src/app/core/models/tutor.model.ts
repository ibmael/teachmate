import type { Lang } from '../utils/format.util';

export type SubjectId = 'science' | 'chemistry' | 'physics' | 'biology' | 'geology';
export type Grade = 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type TeachLang = 'ar' | 'en' | 'both';
export type LessonStatus = 'done' | 'canceled' | 'upcoming' | 'live';
export type PaymentStatus = 'paid' | 'partial' | 'overdue' | 'pending';
export type PayMethod = 'instapay' | 'vodafone' | 'bank' | 'cash';
export type HomeworkMark = 'complete' | 'partial' | 'none';
export type HomeworkStatus = 'pending' | 'review' | HomeworkMark;

export interface Settings {
  teacherNameAr: string;
  teacherNameEn: string;
  whatsapp: string;
  defaultRate: number;
}

export interface Slot {
  day: number;
  hour: number;
  minute: number;
  duration: number;
  subject: SubjectId;
}

export interface StudentParent {
  name: string;
  relation: string;
  phone: string;
}

export interface Student {
  id: string;
  name: string;
  nameEn?: string;
  gender: 'm' | 'f';
  grade: Grade;
  school: string;
  curriculum: string;
  emirate: string;
  subjects: SubjectId[];
  parent: StudentParent;
  startedAt: string;
  rate: number;
  slots: Slot[];
  /** Earlier weekly times, so that editing the schedule leaves past lessons as they were. */
  slotHistory?: { until: number; slots: Slot[] }[];
  /** Earlier prices; `until` is the first month (YYYY-MM) they no longer apply to. */
  rateHistory?: { until: string; rate: number }[];
  weakPoints: string[];
  strengths: string[];
  followUp?: string;
  /** Sample monthly averages; the last one belongs to the month the app was first opened. */
  progress: number[];
  /** Monthly averages entered by the teacher, by YYYY-MM. */
  scores?: Record<string, number>;
  attendance: number;
  since?: number;
  teachLang?: TeachLang;
}

export interface CreateLessonInput {
  studentId: string;
  subject: SubjectId;
  /** UTC timestamp for lesson start (UAE wall-clock time encoded via uaeTime()). */
  startMs: number;
  /** Duration in minutes. */
  duration: number;
}

export type UpdateLessonInput = Partial<CreateLessonInput> & { status?: LessonStatus };

export type CreateStudentInput = Omit<
  Student,
  'id' | 'startedAt' | 'progress' | 'attendance' | 'since'
>;

export type UpdateStudentInput = Partial<
  Omit<Student, 'id' | 'startedAt' | 'since'>
>;

export interface Lesson {
  id: string;
  studentId: string;
  subject: SubjectId;
  start: number;
  duration: number;
  status: LessonStatus;
  topic: string;
}

export interface LessonNote {
  id: string;
  date: number;
  subject: SubjectId;
  topic: string;
  text: string;
  rating: number;
  canceled: boolean;
}

export interface Homework {
  id: string;
  studentId: string;
  subject: SubjectId;
  title: string;
  due: number;
  status: HomeworkStatus;
  marked: boolean;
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

/** Money received from a parent towards one month's bill. */
export interface PaymentRecord {
  id: string;
  studentId: string;
  month: string;
  amount: number;
  method: PayMethod;
  paidOnMs: number;
}

export type Difficulty = 'easy' | 'medium' | 'hard';
export type QuestionType = 'mcq' | 'short' | 'problem';

/** Question text. Formulas are written between backticks so they stay left-to-right. */
export interface QuestionText {
  text: string;
  options?: string[];
  answer: string;
}

export interface Question {
  id: string;
  subject: SubjectId;
  topic: string;
  difficulty: Difficulty;
  type: QuestionType;
  /** At least one language is present. */
  ar?: QuestionText;
  en?: QuestionText;
}

export interface Worksheet {
  id: string;
  title: string;
  subject: SubjectId;
  lang: Lang;
  createdAt: number;
  studentId?: string;
  questions: Question[];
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
  { id: SubjectId; name: string; nameEn: string; dot: string; edge: string; text: string }
> = {
  chemistry: { id: 'chemistry', name: 'الكيمياء', nameEn: 'Chemistry', dot: 'bg-chem', edge: 'border-s-chem', text: 'text-chem' },
  physics: { id: 'physics', name: 'الفيزياء', nameEn: 'Physics', dot: 'bg-phys', edge: 'border-s-phys', text: 'text-phys' },
  biology: { id: 'biology', name: 'الأحياء', nameEn: 'Biology', dot: 'bg-bio', edge: 'border-s-bio', text: 'text-bio' },
  geology: { id: 'geology', name: 'الجيولوجيا', nameEn: 'Geology', dot: 'bg-geo', edge: 'border-s-geo', text: 'text-geo' },
  science: { id: 'science', name: 'العلوم', nameEn: 'Science', dot: 'bg-sci', edge: 'border-s-sci', text: 'text-sci' },
};

export const SUBJECT_IDS: SubjectId[] = ['science', 'chemistry', 'physics', 'biology', 'geology'];

export const TEACH_LANGS: { id: TeachLang; ar: string; en: string }[] = [
  { id: 'ar', ar: 'بالعربي', en: 'In Arabic' },
  { id: 'en', ar: 'بالإنجليزي', en: 'In English' },
  { id: 'both', ar: 'عربي وإنجليزي', en: 'Arabic & English' },
];

export const GRADES: { value: Grade; label: string; labelEn: string }[] = [
  { value: 4, label: 'الصف الرابع', labelEn: 'Grade 4' },
  { value: 5, label: 'الصف الخامس', labelEn: 'Grade 5' },
  { value: 6, label: 'الصف السادس', labelEn: 'Grade 6' },
  { value: 7, label: 'الصف السابع', labelEn: 'Grade 7' },
  { value: 8, label: 'الصف الثامن', labelEn: 'Grade 8' },
  { value: 9, label: 'الصف التاسع', labelEn: 'Grade 9' },
  { value: 10, label: 'الصف العاشر', labelEn: 'Grade 10' },
  { value: 11, label: 'الصف الحادي عشر', labelEn: 'Grade 11' },
  { value: 12, label: 'الصف الثاني عشر', labelEn: 'Grade 12' },
];

export const CURRICULA = [
  'المنهج الوزاري الإماراتي',
  'البريطاني (IGCSE)',
  'البريطاني (A-Level)',
  'الأمريكي',
  'البكالوريا الدولية (IB)',
] as const;

export const EMIRATES = [
  'أبوظبي',
  'دبي',
  'الشارقة',
  'العين',
  'عجمان',
  'رأس الخيمة',
  'الفجيرة',
  'أم القيوين',
] as const;

export const PARENT_RELATIONS = ['الأب', 'الأم', 'ولي الأمر'] as const;

