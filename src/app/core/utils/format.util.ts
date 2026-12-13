export type Lang = 'ar' | 'en';
export type TimeZoneId = 'uae' | 'egypt';

export const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'] as const;
export const MONTH_NAMES = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
] as const;

const DAY_NAMES_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
const MONTH_NAMES_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

const HOUR = 3_600_000;
export const UAE_OFFSET_H = 4;

export function dayName(dow: number, lang: Lang = 'ar'): string {
  return (lang === 'en' ? DAY_NAMES_EN[dow] : DAY_NAMES[dow]) ?? '';
}

export function dayShort(dow: number, lang: Lang = 'ar'): string {
  if (lang === 'en') return dayName(dow, 'en').slice(0, 3);
  return dayName(dow, 'ar').replace('ال', '').slice(0, 3);
}

export function monthName(m: number, lang: Lang = 'ar'): string {
  return (lang === 'en' ? MONTH_NAMES_EN[m] : MONTH_NAMES[m]) ?? '';
}

function monthShort(m: number, lang: Lang): string {
  return lang === 'en' ? monthName(m, 'en').slice(0, 3) : monthName(m, 'ar');
}

function lastWeekdayOfMonth(year: number, month: number, weekday: number): number {
  const last = new Date(Date.UTC(year, month + 1, 0));
  const diff = (last.getUTCDay() - weekday + 7) % 7;
  return last.getUTCDate() - diff;
}

export function egyptOffsetHours(ms: number): number {
  const d = new Date(ms + 2 * HOUR);
  const y = d.getUTCFullYear();
  const start = Date.UTC(y, 3, lastWeekdayOfMonth(y, 3, 5)) - 2 * HOUR;
  const end = Date.UTC(y, 9, lastWeekdayOfMonth(y, 9, 4) + 1) - 3 * HOUR;
  return ms >= start && ms < end ? 3 : 2;
}

export function zoned(ms: number, zone: TimeZoneId): Date {
  const off = zone === 'uae' ? UAE_OFFSET_H : egyptOffsetHours(ms);
  return new Date(ms + off * HOUR);
}

export function uaeTime(y: number, m: number, d: number, h: number, min = 0): number {
  return Date.UTC(y, m, d, h - UAE_OFFSET_H, min);
}

function meridiem(h: number, lang: Lang): string {
  if (lang === 'en') return h < 12 ? 'AM' : 'PM';
  return h < 12 ? 'ص' : 'م';
}

export function fmtTime(ms: number, zone: TimeZoneId = 'uae', lang: Lang = 'ar'): string {
  const d = zoned(ms, zone);
  const h = d.getUTCHours();
  const m = d.getUTCMinutes();
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${meridiem(h, lang)}`;
}

export function fmtClock(ms: number, zone: TimeZoneId = 'uae', lang: Lang = 'ar'): string {
  const d = zoned(ms, zone);
  const h = d.getUTCHours();
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(d.getUTCMinutes()).padStart(2, '0')}:${String(d.getUTCSeconds()).padStart(2, '0')} ${meridiem(h, lang)}`;
}

export function fmtDayDate(ms: number, lang: Lang = 'ar'): string {
  const d = zoned(ms, 'uae');
  const day = dayName(d.getUTCDay(), lang);
  return lang === 'en'
    ? `${day}, ${d.getUTCDate()} ${monthName(d.getUTCMonth(), 'en')}`
    : `${day} ${d.getUTCDate()} ${monthName(d.getUTCMonth(), 'ar')}`;
}

export function fmtDate(ms: number, withYear = false, lang: Lang = 'ar'): string {
  const d = zoned(ms, 'uae');
  const base = `${d.getUTCDate()} ${monthShort(d.getUTCMonth(), lang)}`;
  return withYear ? `${base} ${d.getUTCFullYear()}` : base;
}

export function fmtMonthKey(key: string, lang: Lang = 'ar'): string {
  const [y, m] = key.split('-');
  return `${monthName(Number(m) - 1, lang)} ${y ?? ''}`;
}

export function monthKeyOf(ms: number): string {
  const d = zoned(ms, 'uae');
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function fmtNumber(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function fmtMoney(n: number, lang: Lang = 'ar'): string {
  return lang === 'en' ? `EGP ${fmtNumber(n)}` : `${fmtNumber(n)} ج.م`;
}

export function dayKey(ms: number): string {
  const d = zoned(ms, 'uae');
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

export function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0;
  }
  return h;
}

/** "4 م" / "4 PM" — hour only, for calendar time axes. */
/** Month numbers (0-11) for the last `n` months ending with the current one, oldest first. */
export function recentMonthIndexes(n: number, nowMs: number = Date.now()): number[] {
  const d = zoned(nowMs, 'uae');
  const out: number[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const total = d.getUTCFullYear() * 12 + d.getUTCMonth() - i;
    out.push(((total % 12) + 12) % 12);
  }
  return out;
}

/** A wall-clock time of day, for labels that only need an hour and a minute. */
export function timeOfDay(hour: number, minute = 0): number {
  return Date.UTC(2000, 0, 1, hour - UAE_OFFSET_H, minute);
}

/** "الأحد 13 ديسمبر 2026" — weekday, date and year in UAE time. */
export function fmtDayDateYear(ms: number, lang: Lang = 'ar'): string {
  const d = zoned(ms, 'uae');
  return `${fmtDayDate(ms, lang)} ${d.getUTCFullYear()}`;
}

export function fmtHour(ms: number, zone: TimeZoneId = 'uae', lang: Lang = 'ar'): string {
  const d = zoned(ms, zone);
  const h = d.getUTCHours();
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12} ${h < 12 ? (lang === 'en' ? 'AM' : 'ص') : (lang === 'en' ? 'PM' : 'م')}`;
}
