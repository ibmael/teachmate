import type { Lang } from './format.util';

/** Opens a WhatsApp chat with a prepared message; the teacher presses send herself. */
export function openWhatsApp(phone: string, message: string): void {
  window.open(whatsAppUrl(phone, message), '_blank', 'noopener');
}

export function whatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
}

export interface FeeReminder {
  parent: string;
  student: string;
  month: string;
  balance: string;
  teacher: string;
}

export function feeReminderText(r: FeeReminder, lang: Lang): string {
  return lang === 'en'
    ? `Hello ${r.parent}, a kind reminder that ${r.student}'s lesson fees for ${r.month} have ${r.balance} outstanding. Thank you, ${r.teacher}`
    : `السلام عليكم ${r.parent}، تذكير لطيف برسوم دروس ${r.student} لشهر ${r.month}، والمتبقي ${r.balance}. شكرًا لكم، ${r.teacher}`;
}

export interface ParentReport {
  parent: string;
  student: string;
  month: string;
  teacher: string;
  lessonsDone: number;
  lessonsCanceled: number;
  /** Latest monthly score, 0 when there is none yet. */
  score: number;
  homeworkSolved: number;
  homeworkMarked: number;
  lastNote: string;
}

/** The month in a few lines, leaving out whatever has no data. */
export function parentReportText(r: ParentReport, lang: Lang): string {
  const en = lang === 'en';
  const lines = [
    en ? `Hello ${r.parent}, here is ${r.student}'s report for ${r.month}:` : `السلام عليكم ${r.parent}، ده تقرير ${r.student} لشهر ${r.month}:`,
    en ? `• Lessons done: ${r.lessonsDone}` : `• الدروس اللي تمت: ${r.lessonsDone}`,
  ];
  if (r.lessonsCanceled) lines.push(en ? `• Lessons canceled: ${r.lessonsCanceled}` : `• الدروس الملغاة: ${r.lessonsCanceled}`);
  if (r.score) lines.push(en ? `• Latest score: ${r.score}%` : `• آخر مستوى: ${r.score}%`);
  if (r.homeworkMarked)
    lines.push(
      en ? `• Homework fully solved: ${r.homeworkSolved} of ${r.homeworkMarked}` : `• الواجبات المحلولة كاملة: ${r.homeworkSolved} من ${r.homeworkMarked}`,
    );
  if (r.lastNote) lines.push(en ? `• Last lesson: ${r.lastNote}` : `• آخر درس: ${r.lastNote}`);
  lines.push(r.teacher);
  return lines.join('\n');
}
