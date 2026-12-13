import type { Grade, SubjectId } from './tutor.model';

export type Difficulty = 'easy' | 'medium' | 'hard';
export type QuestionKind = 'mcq' | 'truefalse' | 'short';

export interface Question {
  id: string;
  subject: SubjectId;
  grade: Grade;
  /** Arabic topic label, used for grouping and for the worksheet generator. */
  topic: string;
  topicEn?: string;
  difficulty: Difficulty;
  kind: QuestionKind;
  text: string;
  textEn?: string;
  /** Choice list for `mcq`; empty for the other kinds. */
  options: string[];
  optionsEn?: string[];
  answer: string;
  answerEn?: string;
  createdAt: number;
}

export type CreateQuestionInput = Omit<Question, 'id' | 'createdAt'>;
export type UpdateQuestionInput = Partial<CreateQuestionInput>;

export const DIFFICULTIES: { id: Difficulty; ar: string; en: string; chip: string }[] = [
  { id: 'easy', ar: 'سهل', en: 'Easy', chip: 'bg-success-soft text-foreground' },
  { id: 'medium', ar: 'متوسط', en: 'Medium', chip: 'bg-warning-soft text-foreground' },
  { id: 'hard', ar: 'صعب', en: 'Hard', chip: 'bg-destructive-soft text-foreground' },
];

export const QUESTION_KINDS: { id: QuestionKind; ar: string; en: string }[] = [
  { id: 'mcq', ar: 'اختيار من متعدد', en: 'Multiple choice' },
  { id: 'truefalse', ar: 'صح أو خطأ', en: 'True or false' },
  { id: 'short', ar: 'سؤال مقالي قصير', en: 'Short answer' },
];

export const difficultyLabel = (d: Difficulty, lang: 'ar' | 'en'): string =>
  DIFFICULTIES.find((x) => x.id === d)?.[lang] ?? d;

export const kindLabel = (k: QuestionKind, lang: 'ar' | 'en'): string =>
  QUESTION_KINDS.find((x) => x.id === k)?.[lang] ?? k;
