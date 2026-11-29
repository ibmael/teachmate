import {
  type Lesson,
  type LessonStatus,
  type PayMethod,
  type Payment,
  type PaymentStatus,
  type Settings,
  type Student,
  type SubjectId,
  type UnpaidBalance,
  SUBJECTS,
  SUBJECT_IDS,
} from '../models/tutor.model';
import { dayKey, hashString, monthKeyOf, uaeTime, zoned, type Lang } from '../utils/format.util';
import { tr } from '../utils/i18n-dict.util';

export const DEFAULT_SETTINGS: Settings = {
  teacherNameAr: 'أ. هاجر الغندور',
  teacherNameEn: 'Ms. Hager Elghandour',
  whatsapp: '+20 100 482 6610',
  photo: '',
  defaultRate: 750,
  rates: {},
};

/** Fixed reference "now": Sunday 29 Nov 2026, 5:10 PM UAE time. */
export const NOW = uaeTime(2026, 10, 29, 17, 10);
export const CURRENT_MONTH = '2026-11';
const DAY = 86_400_000;

export const TOPICS: Record<SubjectId, string[]> = {
  chemistry: [
    'الروابط الكيميائية',
    'موازنة المعادلات الكيميائية',
    'المول والحسابات الكيميائية',
    'الأحماض والقواعد',
    'الجدول الدوري',
    'الكيمياء العضوية',
    'سرعة التفاعل والاتزان',
    'الكيمياء الكهربائية',
  ],
  physics: [
    'الحركة في خط مستقيم',
    'قوانين نيوتن',
    'الشغل والطاقة',
    'الكهرباء التيارية',
    'الموجات والصوت',
    'الضوء والانعكاس',
    'الزخم والتصادمات',
    'الكهرومغناطيسية',
    'الفيزياء الحديثة',
  ],
  biology: [
    'الخلية ووظائفها',
    'البناء الضوئي',
    'التنفس الخلوي',
    'الوراثة وقوانين مندل',
    'DNA وتصنيع البروتين',
    'أجهزة جسم الإنسان',
    'النظم البيئية',
    'التصنيف والتنوع الحيوي',
  ],
  science: [
    'المادة وحالاتها',
    'المخاليط والمحاليل',
    'القوى والحركة',
    'الطاقة وأشكالها',
    'الدوائر الكهربائية البسيطة',
    'الكائنات الحية وبيئاتها',
    'جسم الإنسان والصحة',
    'الأرض والفضاء',
  ],
  geology: [
    'المعادن والصخور',
    'الصفائح التكتونية',
    'الزلازل والبراكين',
    'دورة الصخور',
    'الأحافير والزمن الجيولوجي',
    'التجوية والتعرية',
    'جيولوجيا الإمارات',
  ],
};

export const STUDENTS: Student[] = [
  {
    id: 'hamdan',
    name: 'حمدان الكعبي',
    gender: 'm',
    grade: 11,
    subjects: ['chemistry', 'physics'],
    parent: { name: 'سعيد الكعبي', relation: 'الأب', phone: '+971 50 412 7781' },
    rate: 800,
    slots: [
      { day: 0, hour: 16, minute: 0, duration: 60, subject: 'chemistry' },
      { day: 3, hour: 16, minute: 0, duration: 60, subject: 'physics' },
    ],
    progress: [62, 66, 64, 71, 76, 81],
  },
  {
    id: 'maryam',
    name: 'مريم النعيمي',
    gender: 'f',
    grade: 12,
    subjects: ['chemistry'],
    parent: { name: 'عائشة الحمادي', relation: 'الأم', phone: '+971 55 908 1123' },
    rate: 950,
    slots: [
      { day: 1, hour: 16, minute: 0, duration: 90, subject: 'chemistry' },
      { day: 4, hour: 16, minute: 0, duration: 90, subject: 'chemistry' },
    ],
    progress: [78, 80, 79, 83, 85, 88],
  },
  {
    id: 'sultan',
    name: 'سلطان الظاهري',
    gender: 'm',
    grade: 9,
    subjects: ['physics', 'geology'],
    parent: { name: 'محمد الظاهري', relation: 'الأب', phone: '+971 50 233 4410' },
    rate: 650,
    slots: [
      { day: 1, hour: 18, minute: 0, duration: 60, subject: 'physics' },
      { day: 4, hour: 18, minute: 0, duration: 60, subject: 'geology' },
    ],
    followUp: 'انخفاض درجات الفيزياء في آخر اختبارين',
    progress: [70, 68, 66, 64, 60, 57],
  },
  {
    id: 'shamma',
    name: 'شما المهيري',
    gender: 'f',
    grade: 10,
    subjects: ['physics'],
    parent: { name: 'خالد المهيري', relation: 'الأب', phone: '+971 52 610 5590' },
    rate: 800,
    slots: [
      { day: 2, hour: 16, minute: 0, duration: 60, subject: 'physics' },
      { day: 0, hour: 20, minute: 45, duration: 60, subject: 'physics' },
    ],
    progress: [65, 67, 70, 72, 74, 77],
  },
  {
    id: 'rashid',
    name: 'راشد البلوشي',
    gender: 'm',
    grade: 8,
    subjects: ['chemistry', 'physics'],
    parent: { name: 'مريم البلوشي', relation: 'الأم', phone: '+971 56 771 0284' },
    rate: 650,
    slots: [
      { day: 2, hour: 17, minute: 30, duration: 60, subject: 'chemistry' },
      { day: 6, hour: 14, minute: 0, duration: 60, subject: 'physics' },
    ],
    progress: [58, 61, 63, 66, 68, 70],
  },
  {
    id: 'aisha',
    name: 'عائشة السويدي',
    gender: 'f',
    grade: 12,
    subjects: ['chemistry', 'physics'],
    parent: { name: 'أحمد السويدي', relation: 'الأب', phone: '+971 50 118 9036' },
    rate: 750,
    slots: [
      { day: 0, hour: 17, minute: 30, duration: 60, subject: 'physics' },
      { day: 3, hour: 19, minute: 0, duration: 60, subject: 'chemistry' },
    ],
    followUp: 'لم تسلّم آخر واجبين',
    progress: [74, 75, 73, 72, 70, 71],
  },
  {
    id: 'khalifa',
    name: 'خليفة الهاملي',
    gender: 'm',
    grade: 11,
    subjects: ['geology'],
    parent: { name: 'حصة الهاملي', relation: 'الأم', phone: '+971 55 302 6617' },
    rate: 750,
    slots: [
      { day: 2, hour: 19, minute: 0, duration: 60, subject: 'geology' },
      { day: 5, hour: 17, minute: 0, duration: 60, subject: 'geology' },
    ],
    progress: [69, 72, 75, 78, 80, 83],
  },
  {
    id: 'noura',
    name: 'نورة الكتبي',
    gender: 'f',
    grade: 7,
    subjects: ['geology', 'chemistry'],
    parent: { name: 'علي الكتبي', relation: 'الأب', phone: '+971 50 845 2290' },
    rate: 600,
    slots: [
      { day: 3, hour: 17, minute: 30, duration: 60, subject: 'geology' },
      { day: 6, hour: 12, minute: 30, duration: 60, subject: 'chemistry' },
    ],
    progress: [0, 0, 0, 72, 75, 79],
  },
  {
    id: 'abdullah',
    name: 'عبدالله المنصوري',
    gender: 'm',
    grade: 12,
    subjects: ['chemistry'],
    parent: { name: 'فاطمة المنصوري', relation: 'الأم', phone: '+971 52 990 4471' },
    rate: 950,
    slots: [
      { day: 0, hour: 19, minute: 0, duration: 90, subject: 'chemistry' },
      { day: 4, hour: 19, minute: 30, duration: 90, subject: 'chemistry' },
    ],
    followUp: 'اختبار IB التجريبي بعد أسبوعين — يحتاج مراجعة مكثفة',
    progress: [80, 79, 82, 81, 83, 84],
  },
  {
    id: 'hessa',
    name: 'حصة الفلاسي',
    gender: 'f',
    grade: 9,
    subjects: ['physics'],
    parent: { name: 'راشد الفلاسي', relation: 'الأب', phone: '+971 56 204 3358' },
    rate: 800,
    slots: [
      { day: 1, hour: 19, minute: 30, duration: 60, subject: 'physics' },
      { day: 6, hour: 11, minute: 0, duration: 60, subject: 'physics' },
    ],
    progress: [71, 74, 76, 79, 82, 86],
  },
  {
    id: 'saif',
    name: 'سيف الشامسي',
    gender: 'm',
    grade: 5,
    subjects: ['science'],
    parent: { name: 'منى الشامسي', relation: 'الأم', phone: '+971 50 377 1942' },
    rate: 550,
    slots: [
      { day: 1, hour: 15, minute: 0, duration: 45, subject: 'science' },
      { day: 6, hour: 9, minute: 30, duration: 45, subject: 'science' },
    ],
    progress: [64, 66, 69, 71, 74, 78],
  },
  {
    id: 'meitha',
    name: 'ميثاء الزعابي',
    gender: 'f',
    grade: 10,
    subjects: ['biology', 'chemistry'],
    parent: { name: 'عبدالله الزعابي', relation: 'الأب', phone: '+971 55 640 2718' },
    rate: 800,
    slots: [
      { day: 2, hour: 20, minute: 15, duration: 60, subject: 'biology' },
      { day: 5, hour: 18, minute: 30, duration: 60, subject: 'chemistry' },
    ],
    progress: [0, 0, 0, 68, 71, 74],
  },
];

export const teacherName = (s: Settings, lang: Lang): string =>
  lang === 'en' ? s.teacherNameEn || s.teacherNameAr : s.teacherNameAr;

export const studentName = (s: Pick<Student, 'name' | 'nameEn'>, lang: Lang): string =>
  lang === 'en' ? s.nameEn || tr(s.name, 'en') : s.name;

export const subjectName = (id: SubjectId, lang: Lang): string =>
  lang === 'en' ? SUBJECTS[id].nameEn : SUBJECTS[id].name;

export const subjectsLine = (lang: Lang): string =>
  SUBJECT_IDS.map((id) =>
    lang === 'en' ? SUBJECTS[id].nameEn : SUBJECTS[id].name.replace(/^ال/, ''),
  ).join(' · ');

export const latestScore = (s: Student): number =>
  [...s.progress].reverse().find((v) => v > 0) ?? 0;

export const lessonRate = (s: Pick<Student, 'id' | 'rate'>, settings: Settings): number =>
  settings.rates[s.id] ?? s.rate;

const FORCED_CANCELED = new Set(['sultan-2026-11-26-1', 'rashid-2026-11-17-0', 'aisha-2026-12-02-1']);

export function weekStart(ms: number): number {
  const d = zoned(ms, 'uae');
  const dow = (d.getUTCDay() + 6) % 7;
  return uaeTime(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow, 0);
}

export function lessonsBetween(from: number, to: number, students: Student[] = STUDENTS): Lesson[] {
  const out: Lesson[] = [];
  for (let t = from; t < to; t += DAY) {
    const d = zoned(t, 'uae');
    const dow = d.getUTCDay();
    for (const s of students) {
      s.slots.forEach((slot, i) => {
        if (slot.day !== dow) return;
        const start = uaeTime(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), slot.hour, slot.minute);
        if (s.since && dayKey(start) < dayKey(s.since)) return;
        const id = `${s.id}-${dayKey(start)}-${i}`;
        const end = start + slot.duration * 60_000;
        const week = Math.floor(start / (7 * DAY));
        const topics = TOPICS[slot.subject];
        const topic = topics[(week + i + s.grade) % topics.length] ?? '';
        let status: LessonStatus = end <= NOW ? 'done' : start <= NOW ? 'live' : 'upcoming';
        if (
          FORCED_CANCELED.has(id) ||
          (!s.since && status === 'done' && dayKey(start) !== dayKey(NOW) && hashString(id) % 11 === 0)
        ) {
          status = 'canceled';
        }
        out.push({ id, studentId: s.id, subject: slot.subject, start, duration: slot.duration, status, topic });
      });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

export const todayStart = (): number => uaeTime(2026, 10, 29, 0);
export const todaysLessons = (students: Student[] = STUDENTS): Lesson[] =>
  lessonsBetween(todayStart(), todayStart() + DAY, students);

export const upcomingLessons = (n: number, students: Student[] = STUDENTS): Lesson[] =>
  lessonsBetween(todayStart() + DAY, todayStart() + 8 * DAY, students)
    .filter((l) => l.status === 'upcoming')
    .slice(0, n);

const PAYMENT_MONTHS = ['2026-09', '2026-10', '2026-11'];
const DUE_MS: Record<string, number> = {
  '2026-09': uaeTime(2026, 8, 25, 12),
  '2026-10': uaeTime(2026, 9, 25, 12),
  '2026-11': uaeTime(2026, 10, 25, 12),
};
const NEXT_DUE = uaeTime(2026, 11, 1, 12);

const NOV_STATUS: Record<string, PaymentStatus> = {
  hamdan: 'paid',
  maryam: 'paid',
  sultan: 'overdue',
  shamma: 'partial',
  rashid: 'overdue',
  aisha: 'pending',
  khalifa: 'paid',
  noura: 'paid',
  abdullah: 'pending',
  hessa: 'paid',
};
const METHOD_IDS: PayMethod[] = ['instapay', 'vodafone'];

export function buildPayments(
  students: Student[] = STUDENTS,
  settings: Settings = DEFAULT_SETTINGS,
): Payment[] {
  return PAYMENT_MONTHS.flatMap((month, mi) =>
    students.flatMap((s): Payment[] => {
      if (s.since && month < monthKeyOf(s.since)) return [];
      const rate = lessonRate(s, settings);
      const lessons = s.since ? s.slots.length * 4 : s.slots.length * 4 - (hashString(s.id + month) % 2);
      const amount = lessons * rate;
      let base: PaymentStatus = s.since ? 'pending' : 'paid';
      if (!s.since && month === '2026-11') base = NOV_STATUS[s.id] ?? 'paid';
      if (month === '2026-10' && s.id === 'rashid') base = 'overdue';
      const paid = base === 'paid' ? amount : base === 'partial' ? Math.round(amount / 2) : 0;
      const status: PaymentStatus = paid >= amount ? 'paid' : paid > 0 ? 'partial' : base;
      const p: Payment = {
        studentId: s.id,
        month,
        lessons,
        rate,
        amount,
        paid,
        status,
        dueMs: base === 'pending' ? NEXT_DUE : (DUE_MS[month] ?? NEXT_DUE),
      };
      if (paid > 0) {
        p.paidOnMs = uaeTime(2026, 8 + mi, 18 + (hashString(s.id) % 8), 12);
        p.method = METHOD_IDS[hashString(s.id + month) % METHOD_IDS.length] ?? 'instapay';
      }
      return [p];
    }),
  );
}

export const PAYMENTS = buildPayments();

export function unpaidBalances(list: Payment[] = PAYMENTS): UnpaidBalance[] {
  return list
    .filter((p) => p.status !== 'paid')
    .map((p) => ({ ...p, balance: p.amount - p.paid }))
    .sort((a, b) => b.balance - a.balance);
}
