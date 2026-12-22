import {
  GRADES,
  SUBJECTS,
  TEACH_LANGS,
  type Homework,
  type HomeworkStatus,
  type Lesson,
  type LessonStatus,
  type PayMethod,
  type Payment,
  type Settings,
  type Student,
  type SubjectId,
  type TeachLang,
  type UnpaidBalance,
} from '../models/tutor.model';
import { dayKey, hashString, monthKeyOf, uaeTime, zoned, type Lang } from '../utils/format.util';
import { tr } from '../utils/i18n-dict.util';
import { anchorMs } from '../utils/store.util';

/** Made-up details shown until the teacher enters her own in Settings. */
export const DEFAULT_SETTINGS: Settings = {
  teacherNameAr: 'أ. سارة أحمد',
  teacherNameEn: 'Ms. Sara Ahmed',
  whatsapp: '+20 100 000 0000',
  defaultRate: 750,
};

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
    parent: { name: 'سعيد الكعبي', relation: 'الأب', phone: '+971 50 412 7781' },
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
    parent: { name: 'عائشة الحمادي', relation: 'الأم', phone: '+971 55 908 1123' },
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
    parent: { name: 'محمد الظاهري', relation: 'الأب', phone: '+971 50 233 4410' },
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
    parent: { name: 'خالد المهيري', relation: 'الأب', phone: '+971 52 610 5590' },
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
    parent: { name: 'مريم البلوشي', relation: 'الأم', phone: '+971 56 771 0284' },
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
    parent: { name: 'أحمد السويدي', relation: 'الأب', phone: '+971 50 118 9036' },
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
    parent: { name: 'حصة الهاملي', relation: 'الأم', phone: '+971 55 302 6617' },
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
    parent: { name: 'علي الكتبي', relation: 'الأب', phone: '+971 50 845 2290' },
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
    parent: { name: 'فاطمة المنصوري', relation: 'الأم', phone: '+971 52 990 4471' },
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
    parent: { name: 'راشد الفلاسي', relation: 'الأب', phone: '+971 56 204 3358' },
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
    parent: { name: 'منى الشامسي', relation: 'الأم', phone: '+971 50 377 1942' },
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
    parent: { name: 'عبدالله الزعابي', relation: 'الأب', phone: '+971 55 640 2718' },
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

export const gradeLabel = (g: number, lang: Lang = 'ar'): string => {
  const x = GRADES.find((v) => v.value === g);
  return lang === 'en' ? (x?.labelEn ?? `Grade ${g}`) : (x?.label ?? `الصف ${g}`);
};

export const teachLangOf = (s: Pick<Student, 'teachLang'>): TeachLang => s.teachLang ?? 'ar';

export const teachLangLabel = (l: TeachLang, lang: Lang): string =>
  TEACH_LANGS.find((x) => x.id === l)?.[lang] ?? l;

/** `n` months before `month`, then `month` itself, oldest first. */
export function monthsBack(month: string, n: number): string[] {
  const [y, m] = month.split('-').map(Number);
  return Array.from({ length: n + 1 }, (_, i) => monthKeyOf(uaeTime(y!, m! - 1 - n + i, 1, 0)));
}

/** Monthly quiz averages: the sample ones, overlaid with what the teacher entered. */
export function scoresByMonth(s: Student): Map<string, number> {
  const months = monthsBack(monthKeyOf(anchorMs()), s.progress.length - 1);
  const out = new Map<string, number>();
  s.progress.forEach((score, i) => {
    if (score > 0) out.set(months[i]!, score);
  });
  for (const [month, score] of Object.entries(s.scores ?? {})) out.set(month, score);
  return out;
}

export const latestScore = (s: Student): number => {
  const latest = [...scoresByMonth(s)].reduce<[string, number] | null>(
    (a, b) => (!a || b[0] > a[0] ? b : a),
    null,
  );
  return latest?.[1] ?? 0;
};

export const rateForMonth = (s: Student, month: string): number =>
  s.rateHistory?.find((h) => month < h.until)?.rate ?? s.rate;

export function weekStart(ms: number): number {
  const d = zoned(ms, 'uae');
  const dow = (d.getUTCDay() + 6) % 7;
  return uaeTime(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow, 0);
}

export function lessonsBetween(
  from: number,
  to: number,
  students: readonly Student[],
  nowMs: number,
): Lesson[] {
  const out: Lesson[] = [];
  const anchor = anchorMs();
  for (let t = from; t < to; t += DAY) {
    const d = zoned(t, 'uae');
    const dow = d.getUTCDay();
    for (const s of students) {
      const slots = s.slotHistory?.find((h) => t < h.until)?.slots ?? s.slots;
      slots.forEach((slot, i) => {
        if (slot.day !== dow) return;
        const start = uaeTime(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), slot.hour, slot.minute);
        if (s.since && dayKey(start) < dayKey(s.since)) return;
        const id = `${s.id}-${dayKey(start)}-${i}`;
        const end = start + slot.duration * 60_000;
        const week = Math.floor(start / (7 * DAY));
        const topics = TOPICS[slot.subject];
        // Planned topic; students added by the teacher start without a plan.
        const topic = s.since ? '' : (topics[(week + i + s.grade) % topics.length] ?? '');
        let status: LessonStatus = end <= nowMs ? 'done' : start <= nowMs ? 'live' : 'upcoming';
        // Sample history: a few past lessons were canceled.
        if (!s.since && dayKey(start) < dayKey(anchor) && hashString(id) % 11 === 0) {
          status = 'canceled';
        }
        out.push({ id, studentId: s.id, subject: slot.subject, start, duration: slot.duration, status, topic });
      });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

export const todayStart = (nowMs: number): number => {
  const d = zoned(nowMs, 'uae');
  return uaeTime(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0);
};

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

export function sampleNote(l: Lesson, s: Student, lang: Lang): { text: string; rating: number } {
  if (l.status === 'canceled') return { text: CANCELED_NOTE[lang], rating: 0 };
  const h = hashString(l.id);
  const tpl = NOTE_TEMPLATES[lang][h % NOTE_TEMPLATES[lang].length] ?? '';
  const weak = tr(s.weakPoints[h % (s.weakPoints.length || 1)] ?? l.topic, lang);
  return {
    text: tpl
      .replace('{topic}', tr(l.topic, lang))
      .replace('{weak}', weak)
      .replace('{score}', String(6 + (h % 5))),
    rating: 3 + (h % 3),
  };
}

const HW_TITLES: Record<Lang, string[]> = {
  ar: ['ورقة عمل', 'مسائل تدريبية', 'ملخص درس', 'أسئلة امتحان سابق'],
  en: ['Worksheet', 'Practice problems', 'Lesson summary', 'Past exam questions'],
};

export function sampleHomework(s: Student, lang: Lang, nowMs: number): Homework[] {
  if (s.since) return [];
  const items: Homework[] = [];
  for (let i = 0; i < 9; i++) {
    const subject = s.subjects[i % s.subjects.length] ?? 'chemistry';
    const topic = TOPICS[subject][(i * 3 + s.grade) % TOPICS[subject].length] ?? '';
    const due = todayStart(anchorMs()) + (2 - i * 7) * DAY + 18 * 3_600_000;
    const id = `${s.id}-hw-${i}`;
    const h = hashString(id);
    let status: HomeworkStatus = due > nowMs ? 'pending' : due > anchorMs() ? 'review' : 'complete';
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
  { id: 'bank', ar: 'تحويل بنكي', en: 'Bank transfer' },
  { id: 'cash', ar: 'نقدًا', en: 'Cash' },
];

export const methodLabel = (m: string, lang: Lang): string =>
  PAY_METHODS.find((x) => x.id === m)?.[lang] ?? m;

export function unpaidBalances(list: readonly Payment[]): UnpaidBalance[] {
  return list
    .filter((p) => p.status !== 'paid')
    .map((p) => ({ ...p, balance: p.amount - p.paid }))
    .sort((a, b) => b.balance - a.balance);
}
