import {
  GRADES,
  SUBJECTS,
  SUBJECT_IDS,
  TEACH_LANGS,
  type Homework,
  type HomeworkMark,
  type HomeworkStatus,
  type Lesson,
  type LessonNote,
  type LessonStatus,
  type PayMethod,
  type Payment,
  type PaymentStatus,
  type Settings,
  type Student,
  type SubjectId,
  type TeachLang,
  type UnpaidBalance,
} from '../models/tutor.model';
import { dayKey, hashString, monthKeyOf, uaeTime, zoned, type Lang } from '../utils/format.util';
import { tr } from '../utils/i18n-dict.util';

/** Made-up details shown until the teacher enters her own in Settings. */
export const DEFAULT_SETTINGS: Settings = {
  teacherNameAr: 'أ. سارة أحمد',
  teacherNameEn: 'Ms. Sara Ahmed',
  whatsapp: '+20 100 000 0000',
  photo: '',
  defaultRate: 750,
  rates: {},
};

/**
 * Reference "now" for the sample data. Read once when the app boots, so a fresh
 * load always shows the current week and the current billing month instead of a
 * date frozen into the source.
 */
export const NOW = Date.now();
export const CURRENT_MONTH = monthKeyOf(NOW);
const DAY = 86_400_000;

/** Month key `n` months before NOW. Negative values look forward. */
function monthKeyBack(n: number): string {
  const d = zoned(NOW, 'uae');
  const total = d.getUTCFullYear() * 12 + d.getUTCMonth() - n;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`;
}

/** A day inside a `YYYY-MM` month key, at a UAE wall-clock hour. */
function monthDay(key: string, day: number, hour = 12): number {
  const [y, m] = key.split('-').map(Number);
  return uaeTime(y ?? 0, (m ?? 1) - 1, day, hour);
}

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

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'hamdan',
    teachLang: 'both',
    name: 'حمدان الكعبي',
    gender: 'm',
    grade: 11,
    school: 'مدرسة الشويفات الدولية',
    curriculum: 'البريطاني (A-Level)',
    emirate: 'دبي',
    subjects: ['chemistry', 'physics'],
    parent: { name: 'سعيد الكعبي', relation: 'الأب', phone: '+971 50 000 0001' },
    startedAt: '2025-09',
    rate: 800,
    slots: [
      { day: 0, hour: 16, minute: 0, duration: 60, subject: 'chemistry' },
      { day: 3, hour: 16, minute: 0, duration: 60, subject: 'physics' },
    ],
    weakPoints: ['الحسابات الكيميائية بالمول', 'تحويل الوحدات', 'رسم المتجهات'],
    strengths: ['فهم سريع للمفاهيم', 'تنظيم الحل'],
    progress: [62, 66, 64, 71, 76, 81],
    attendance: 96,
  },
  {
    id: 'maryam',
    teachLang: 'en',
    name: 'مريم النعيمي',
    gender: 'f',
    grade: 12,
    school: 'أكاديمية جيمس العالمية',
    curriculum: 'البكالوريا الدولية (IB)',
    emirate: 'أبوظبي',
    subjects: ['chemistry'],
    parent: { name: 'عائشة الحمادي', relation: 'الأم', phone: '+971 50 000 0002' },
    startedAt: '2025-01',
    rate: 950,
    slots: [
      { day: 1, hour: 16, minute: 0, duration: 90, subject: 'chemistry' },
      { day: 4, hour: 16, minute: 0, duration: 90, subject: 'chemistry' },
    ],
    weakPoints: ['الكيمياء الكهربائية', 'آليات التفاعل العضوي'],
    strengths: ['دقة عالية', 'التزام بالواجبات'],
    progress: [78, 80, 79, 83, 85, 88],
    attendance: 100,
  },
  {
    id: 'sultan',
    name: 'سلطان الظاهري',
    gender: 'm',
    grade: 9,
    school: 'مدرسة خليفة بن زايد',
    curriculum: 'المنهج الوزاري الإماراتي',
    emirate: 'العين',
    subjects: ['physics', 'geology'],
    parent: { name: 'محمد الظاهري', relation: 'الأب', phone: '+971 50 000 0003' },
    startedAt: '2026-09',
    rate: 650,
    slots: [
      { day: 1, hour: 18, minute: 0, duration: 60, subject: 'physics' },
      { day: 4, hour: 18, minute: 0, duration: 60, subject: 'geology' },
    ],
    weakPoints: ['قوانين نيوتن', 'قراءة الرسوم البيانية', 'المسائل الكلامية'],
    strengths: ['حب للجيولوجيا', 'أسئلة ذكية'],
    followUp: 'انخفاض درجات الفيزياء في آخر اختبارين',
    progress: [70, 68, 66, 64, 60, 57],
    attendance: 85,
  },
  {
    id: 'shamma',
    teachLang: 'en',
    name: 'شما المهيري',
    gender: 'f',
    grade: 10,
    school: 'مدرسة جيمس ويلينغتون',
    curriculum: 'البريطاني (IGCSE)',
    emirate: 'دبي',
    subjects: ['physics'],
    parent: { name: 'خالد المهيري', relation: 'الأب', phone: '+971 50 000 0004' },
    startedAt: '2026-03',
    rate: 800,
    slots: [
      { day: 2, hour: 16, minute: 0, duration: 60, subject: 'physics' },
      { day: 0, hour: 20, minute: 45, duration: 60, subject: 'physics' },
    ],
    weakPoints: ['الكهرباء التيارية', 'الدوائر على التوازي'],
    strengths: ['مثابرة', 'مهارات حسابية جيدة'],
    progress: [65, 67, 70, 72, 74, 77],
    attendance: 93,
  },
  {
    id: 'rashid',
    name: 'راشد البلوشي',
    gender: 'm',
    grade: 8,
    school: 'مدرسة النهضة الوطنية',
    curriculum: 'الأمريكي',
    emirate: 'الشارقة',
    subjects: ['chemistry', 'physics'],
    parent: { name: 'مريم البلوشي', relation: 'الأم', phone: '+971 50 000 0005' },
    startedAt: '2025-10',
    rate: 650,
    slots: [
      { day: 2, hour: 17, minute: 30, duration: 60, subject: 'chemistry' },
      { day: 6, hour: 14, minute: 0, duration: 60, subject: 'physics' },
    ],
    weakPoints: ['الجدول الدوري', 'التركيز لفترات طويلة'],
    strengths: ['فضول علمي', 'يحب التجارب'],
    progress: [58, 61, 63, 66, 68, 70],
    attendance: 88,
  },
  {
    id: 'aisha',
    name: 'عائشة السويدي',
    gender: 'f',
    grade: 12,
    school: 'مدرسة الاتحاد الخاصة',
    curriculum: 'المنهج الوزاري الإماراتي',
    emirate: 'الشارقة',
    subjects: ['chemistry', 'physics'],
    parent: { name: 'أحمد السويدي', relation: 'الأب', phone: '+971 50 000 0006' },
    startedAt: '2025-09',
    rate: 750,
    slots: [
      { day: 0, hour: 17, minute: 30, duration: 60, subject: 'physics' },
      { day: 3, hour: 19, minute: 0, duration: 60, subject: 'chemistry' },
    ],
    weakPoints: ['الكهرومغناطيسية', 'سرعة التفاعل'],
    strengths: ['حفظ القوانين', 'خط واضح ومنظم'],
    followUp: 'لم تسلّم آخر واجبين',
    progress: [74, 75, 73, 72, 70, 71],
    attendance: 90,
  },
  {
    id: 'khalifa',
    name: 'خليفة الهاملي',
    gender: 'm',
    grade: 11,
    school: 'مدرسة الشويفات الدولية',
    curriculum: 'الأمريكي',
    emirate: 'أبوظبي',
    subjects: ['geology'],
    parent: { name: 'حصة الهاملي', relation: 'الأم', phone: '+971 50 000 0007' },
    startedAt: '2026-02',
    rate: 750,
    slots: [
      { day: 2, hour: 19, minute: 0, duration: 60, subject: 'geology' },
      { day: 5, hour: 17, minute: 0, duration: 60, subject: 'geology' },
    ],
    weakPoints: ['الزمن الجيولوجي', 'تصنيف الصخور المتحولة'],
    strengths: ['ربط المفاهيم بالواقع'],
    progress: [69, 72, 75, 78, 80, 83],
    attendance: 97,
  },
  {
    id: 'noura',
    name: 'نورة الكتبي',
    gender: 'f',
    grade: 7,
    school: 'مدرسة خليفة بن زايد',
    curriculum: 'المنهج الوزاري الإماراتي',
    emirate: 'أبوظبي',
    subjects: ['geology', 'chemistry'],
    parent: { name: 'علي الكتبي', relation: 'الأب', phone: '+971 50 000 0008' },
    startedAt: '2026-09',
    rate: 600,
    slots: [
      { day: 3, hour: 17, minute: 30, duration: 60, subject: 'geology' },
      { day: 6, hour: 12, minute: 30, duration: 60, subject: 'chemistry' },
    ],
    weakPoints: ['المصطلحات العلمية', 'كتابة الإجابات المقالية'],
    strengths: ['متحمسة', 'رسم ممتاز'],
    progress: [0, 0, 0, 72, 75, 79],
    attendance: 100,
  },
  {
    id: 'abdullah',
    teachLang: 'en',
    name: 'عبدالله المنصوري',
    gender: 'm',
    grade: 12,
    school: 'أكاديمية جيمس العالمية',
    curriculum: 'البكالوريا الدولية (IB)',
    emirate: 'دبي',
    subjects: ['chemistry'],
    parent: { name: 'فاطمة المنصوري', relation: 'الأم', phone: '+971 50 000 0009' },
    startedAt: '2025-08',
    rate: 950,
    slots: [
      { day: 0, hour: 19, minute: 0, duration: 90, subject: 'chemistry' },
      { day: 4, hour: 19, minute: 30, duration: 90, subject: 'chemistry' },
    ],
    weakPoints: ['الاتزان الكيميائي', 'الأسئلة متعددة الخطوات'],
    strengths: ['قدرة تحليلية عالية'],
    followUp: 'اختبار IB التجريبي بعد أسبوعين — يحتاج مراجعة مكثفة',
    progress: [80, 79, 82, 81, 83, 84],
    attendance: 94,
  },
  {
    id: 'hessa',
    teachLang: 'both',
    name: 'حصة الفلاسي',
    gender: 'f',
    grade: 9,
    school: 'مدرسة جيمس ويلينغتون',
    curriculum: 'البريطاني (IGCSE)',
    emirate: 'دبي',
    subjects: ['physics'],
    parent: { name: 'راشد الفلاسي', relation: 'الأب', phone: '+971 50 000 0010' },
    startedAt: '2026-01',
    rate: 800,
    slots: [
      { day: 1, hour: 19, minute: 30, duration: 60, subject: 'physics' },
      { day: 6, hour: 11, minute: 0, duration: 60, subject: 'physics' },
    ],
    weakPoints: ['الموجات والصوت'],
    strengths: ['أسئلة ممتازة', 'سريعة الاستيعاب'],
    progress: [71, 74, 76, 79, 82, 86],
    attendance: 98,
  },
  {
    id: 'saif',
    teachLang: 'en',
    name: 'سيف الشامسي',
    gender: 'm',
    grade: 5,
    school: 'أكاديمية دبي الأمريكية',
    curriculum: 'الأمريكي',
    emirate: 'دبي',
    subjects: ['science'],
    parent: { name: 'منى الشامسي', relation: 'الأم', phone: '+971 50 000 0011' },
    startedAt: '2026-04',
    rate: 550,
    slots: [
      { day: 1, hour: 15, minute: 0, duration: 45, subject: 'science' },
      { day: 6, hour: 9, minute: 30, duration: 45, subject: 'science' },
    ],
    weakPoints: ['كتابة الاستنتاج العلمي', 'المصطلحات العلمية بالإنجليزية'],
    strengths: ['ملاحظة دقيقة', 'يحب التجارب'],
    progress: [64, 66, 69, 71, 74, 78],
    attendance: 95,
  },
  {
    id: 'meitha',
    teachLang: 'both',
    name: 'ميثاء الزعابي',
    gender: 'f',
    grade: 10,
    school: 'مدرسة الاتحاد الخاصة',
    curriculum: 'المنهج الوزاري الإماراتي',
    emirate: 'الشارقة',
    subjects: ['biology', 'chemistry'],
    parent: { name: 'عبدالله الزعابي', relation: 'الأب', phone: '+971 50 000 0012' },
    startedAt: '2026-09',
    rate: 800,
    slots: [
      { day: 2, hour: 20, minute: 15, duration: 60, subject: 'biology' },
      { day: 5, hour: 18, minute: 30, duration: 60, subject: 'chemistry' },
    ],
    weakPoints: ['الوراثة وقوانين مندل', 'موازنة المعادلات الكيميائية'],
    strengths: ['تلخيص ممتاز', 'التزام بالواجبات'],
    progress: [0, 0, 0, 68, 71, 74],
    attendance: 100,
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

export const gradeLabel = (g: number, lang: Lang = 'ar'): string => {
  const x = GRADES.find((v) => v.value === g);
  return lang === 'en' ? (x?.labelEn ?? `Grade ${g}`) : (x?.label ?? `الصف ${g}`);
};

export const teachLangOf = (s: Pick<Student, 'teachLang'>): TeachLang => s.teachLang ?? 'ar';

export const teachLangLabel = (l: TeachLang, lang: Lang): string =>
  TEACH_LANGS.find((x) => x.id === l)?.[lang] ?? l;

export const latestScore = (s: Student): number =>
  [...s.progress].reverse().find((v) => v > 0) ?? 0;

export const lessonRate = (s: Pick<Student, 'id' | 'rate'>, settings: Settings): number =>
  settings.rates[s.id] ?? s.rate;

/** A few seeded cancellations, anchored to the current week so they stay visible. */
function forcedCanceled(): Set<string> {
  const today = todayStart();
  const at = (studentId: string, dayOffset: number, slotIndex: number): string =>
    `${studentId}-${dayKey(today + dayOffset * DAY)}-${slotIndex}`;
  return new Set([at('sultan', -3, 1), at('rashid', -12, 0), at('aisha', 2, 1)]);
}

export function weekStart(ms: number): number {
  const d = zoned(ms, 'uae');
  const dow = (d.getUTCDay() + 6) % 7;
  return uaeTime(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow, 0);
}

export function lessonsBetween(
  from: number,
  to: number,
  students: readonly Student[],
  nowMs: number = NOW,
): Lesson[] {
  const out: Lesson[] = [];
  const canceled = forcedCanceled();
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
        let status: LessonStatus = end <= nowMs ? 'done' : start <= nowMs ? 'live' : 'upcoming';
        if (
          canceled.has(id) ||
          (!s.since && status === 'done' && dayKey(start) !== dayKey(nowMs) && hashString(id) % 11 === 0)
        ) {
          status = 'canceled';
        }
        out.push({ id, studentId: s.id, subject: slot.subject, start, duration: slot.duration, status, topic });
      });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

export const todayStart = (nowMs: number = NOW): number => {
  const d = zoned(nowMs, 'uae');
  return uaeTime(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0);
};
export const todaysLessons = (students: readonly Student[]): Lesson[] =>
  lessonsBetween(todayStart(), todayStart() + DAY, students);

export const upcomingLessons = (n: number, students: readonly Student[]): Lesson[] =>
  lessonsBetween(todayStart() + DAY, todayStart() + 8 * DAY, students)
    .filter((l) => l.status === 'upcoming')
    .slice(0, n);

const NOTE_TEMPLATES: Record<Lang, string[]> = {
  ar: [
    'مراجعة {topic} مع حل 10 تمارين تطبيقية. الفهم جيد مع حاجة لسرعة أكبر في الحل.',
    'شرح مفصل لـ {topic} بأمثلة من الحياة اليومية. ظهرت صعوبة في {weak}.',
    'اختبار قصير في {topic}: الدرجة {score}/10. تحسن ملحوظ مقارنة بالأسبوع الماضي.',
    'حل أسئلة امتحانات سابقة على {topic}. يُنصح بمراجعة {weak} قبل الدرس القادم.',
    'درس تفاعلي في {topic} باستخدام محاكاة. مشاركة ممتازة وأسئلة في محلها.',
  ],
  en: [
    'Reviewed {topic} with 10 practice exercises. Good understanding; needs to work faster.',
    'Detailed explanation of {topic} with everyday examples. Some difficulty with {weak}.',
    'Short quiz on {topic}: scored {score}/10. Clear improvement on last week.',
    'Worked through past exam questions on {topic}. Review {weak} before the next lesson.',
    'Interactive lesson on {topic} using a simulation. Excellent participation and sharp questions.',
  ],
};

const CANCELED_NOTE: Record<Lang, string> = {
  ar: 'أُلغي الدرس بطلب من ولي الأمر — سيتم تعويضه هذا الأسبوع.',
  en: "Lesson canceled at the parent's request — to be made up this week.",
};

export function notesForStudent(s: Student, lang: Lang = 'ar'): LessonNote[] {
  return lessonsBetween(todayStart() - 35 * DAY, todayStart() + 7 * DAY, [s])
    .filter((l) => l.status === 'done' || l.status === 'canceled')
    .reverse()
    .map((l) => {
      const h = hashString(l.id);
      const tpl = NOTE_TEMPLATES[lang][h % NOTE_TEMPLATES[lang].length] ?? '';
      const weak = s.weakPoints.length
        ? tr(s.weakPoints[h % s.weakPoints.length] ?? '', lang)
        : tr(l.topic, lang);
      const text =
        l.status === 'canceled'
          ? CANCELED_NOTE[lang]
          : tpl
              .replace('{topic}', tr(l.topic, lang))
              .replace('{weak}', weak)
              .replace('{score}', String(6 + (h % 5)));
      return {
        id: l.id,
        date: l.start,
        subject: l.subject,
        topic: l.topic,
        text,
        rating: 3 + (h % 3),
        canceled: l.status === 'canceled',
      };
    });
}

const HW_TITLES: Record<Lang, string[]> = {
  ar: ['ورقة عمل', 'مسائل تدريبية', 'ملخص درس', 'أسئلة امتحان سابق'],
  en: ['Worksheet', 'Practice problems', 'Lesson summary', 'Past exam questions'],
};

export function homeworkForStudent(s: Student, lang: Lang = 'ar'): Homework[] {
  if (s.since) return [];
  const items: Homework[] = [];
  for (let i = 0; i < 9; i++) {
    const subject = s.subjects[i % s.subjects.length] ?? 'chemistry';
    const topic = TOPICS[subject][(i * 3 + s.grade) % TOPICS[subject].length] ?? '';
    const due = todayStart() + (2 - i * 7) * DAY + 18 * 3_600_000;
    const id = `${s.id}-hw-${i}`;
    const h = hashString(id);
    let status: HomeworkStatus = due > NOW ? 'pending' : 'complete';
    if (s.id === 'aisha' && (i === 1 || i === 2)) status = 'none';
    else if (status === 'complete' && i === 1 && h % 3 === 0) status = 'review';
    else if (status === 'complete' && h % 7 === 0) status = 'none';
    else if (status === 'complete' && h % 4 === 0) status = 'partial';
    const title = `${HW_TITLES[lang][i % 4] ?? ''}: ${tr(topic, lang)}`;
    items.push({ id, studentId: s.id, subject, title, due, status, marked: false });
  }
  return items;
}

export function homeworkCounts(list: readonly Homework[]) {
  const c = { complete: 0, partial: 0, none: 0, review: 0, pending: 0 };
  for (const h of list) c[h.status]++;
  return c;
}

export const PAY_METHODS: { id: PayMethod; ar: string; en: string }[] = [
  { id: 'instapay', ar: 'إنستاباي', en: 'InstaPay' },
  { id: 'vodafone', ar: 'فودافون كاش', en: 'Vodafone Cash' },
  { id: 'cash', ar: 'كاش', en: 'Cash' },
];

export const methodLabel = (m: string, lang: Lang): string =>
  PAY_METHODS.find((x) => x.id === m)?.[lang] ?? m;

/** Six billing months of history, ending with the current one. */
const PAYMENT_MONTHS = Array.from({ length: 6 }, (_, i) => monthKeyBack(5 - i));
const DUE_MS: Record<string, number> = Object.fromEntries(
  PAYMENT_MONTHS.map((month) => [month, monthDay(month, 25)]),
);
const NEXT_DUE = monthDay(monthKeyBack(-1), 1);

const CURRENT_STATUS: Record<string, PaymentStatus> = {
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
  students: readonly Student[],
  settings: Settings = DEFAULT_SETTINGS,
): Payment[] {
  return PAYMENT_MONTHS.flatMap((month, mi) =>
    students.flatMap((s): Payment[] => {
      if (s.since && month < monthKeyOf(s.since)) return [];
      const rate = lessonRate(s, settings);
      const lessons = s.since
        ? s.slots.length * 4
        : s.slots.length * 4 - (hashString(s.id + month) % 2);
      const amount = lessons * rate;
      let base: PaymentStatus = s.since ? 'pending' : 'paid';
      if (!s.since && month === CURRENT_MONTH) base = CURRENT_STATUS[s.id] ?? 'paid';
      if (month === PAYMENT_MONTHS[1] && s.id === 'rashid') base = 'overdue';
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
        p.paidOnMs = monthDay(PAYMENT_MONTHS[mi] ?? CURRENT_MONTH, 18 + (hashString(s.id) % 8));
        p.method = METHOD_IDS[hashString(s.id + month) % METHOD_IDS.length] ?? 'instapay';
      }
      return [p];
    }),
  );
}

export function unpaidBalances(list: readonly Payment[]): UnpaidBalance[] {
  return list
    .filter((p) => p.status !== 'paid')
    .map((p) => ({ ...p, balance: p.amount - p.paid }))
    .sort((a, b) => b.balance - a.balance);
}
