import type { Lang } from './format.util';

/** Opens a WhatsApp chat with a prepared message; the teacher presses send herself. */
export function openWhatsApp(phone: string, message: string): void {
  const url = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener');
}

export function initials(name: string): string {
  const words = name
    .replace(/^(أ\.|Ms\.|Mr\.|Dr\.)\s*/, '')
    .split(' ')
    .filter(Boolean);
  const first = words[0]?.[0] ?? '';
  const second = words[1]?.replace(/^(ال|Al\s?)/, '')[0] ?? '';
  return (first + second).toUpperCase();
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
