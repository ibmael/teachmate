import type { Difficulty, HomeworkStatus, PaymentStatus, QuestionType } from '../models/tutor.model';

interface Label {
  ar: string;
  en: string;
}
interface StatusLabel extends Label {
  dot: string;
}

export const PAY_STATUS_META: Record<PaymentStatus, StatusLabel> = {
  paid: { ar: 'مدفوع', en: 'Paid', dot: 'bg-success' },
  partial: { ar: 'مدفوع جزئيًا', en: 'Partly paid', dot: 'bg-warning' },
  overdue: { ar: 'متأخر', en: 'Overdue', dot: 'bg-destructive' },
  pending: { ar: 'مستحق قريبًا', en: 'Due soon', dot: 'bg-muted-foreground' },
};

export const HW_STATUS_META: Record<HomeworkStatus, StatusLabel> = {
  pending: { ar: 'لم يحن موعده', en: 'Not due yet', dot: 'bg-muted-foreground' },
  review: { ar: 'بانتظار التقييم', en: 'To mark', dot: 'bg-warning' },
  complete: { ar: 'حلّ كامل', en: 'Solved', dot: 'bg-success' },
  partial: { ar: 'حلّ ناقص', en: 'Partly solved', dot: 'bg-warning' },
  none: { ar: 'لم يُحل', en: 'Not solved', dot: 'bg-destructive' },
};

export const DIFFICULTY_META: Record<Difficulty, StatusLabel> = {
  easy: { ar: 'سهل', en: 'Easy', dot: 'bg-success' },
  medium: { ar: 'متوسط', en: 'Medium', dot: 'bg-warning' },
  hard: { ar: 'صعب', en: 'Hard', dot: 'bg-destructive' },
};
export const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

export const QUESTION_TYPE_META: Record<QuestionType, Label> = {
  mcq: { ar: 'اختيار من متعدد', en: 'Multiple choice' },
  short: { ar: 'إجابة قصيرة', en: 'Short answer' },
  problem: { ar: 'مسألة', en: 'Problem' },
};
export const QUESTION_TYPES: QuestionType[] = ['mcq', 'short', 'problem'];
