<div dir="rtl">

# مساعد المعلّم

تطبيق لمعلّمة علوم خاصة: طلابها وجدولها الأسبوعي وسجل دروسها وواجباتها ومستحقاتها، بالعربي من اليمين لليسار مع نسخة إنجليزية كاملة.

اتبنى على متطلبات معلّمة بتشتغل فعلًا في الإمارات: صفوف من الرابع للثاني عشر، مناهج وزارية وبريطانية وأمريكية وIB، طلاب من الإمارات السبع، وحصص بالاسم والوقت والمستحقات بالدرهم. وبما إنها بين توقيتين، الهيدر بيعرض توقيت الإمارات وجنبه توقيت مصر.

## الشاشات

| لوحة التحكم | الطلاب |
| --- | --- |
| ![لوحة التحكم](docs/screenshots/dash.webp) | ![الطلاب](docs/screenshots/students.webp) |

| الجدول الأسبوعي | ملف الطالب |
| --- | --- |
| ![الجدول الأسبوعي](docs/screenshots/schedule.webp) | ![ملف الطالب](docs/screenshots/detail.webp) |

| الموبايل |
| --- |
| ![الموبايل](docs/screenshots/mobile.webp) |

## اللي شغال

**يومك**
- لوحة التحكم: دروس النهاردة بحالتها (جارٍ الآن، قادم، تم، أُلغي)، عدد دروس الأسبوع، إجمالي المستحقات، والطلاب اللي محتاجين متابعة.
- جدول أسبوعي بالحصص مرتّبة بالوقت ومتلوّنة بالمادة، وتنقّل بين الأسابيع.

**الطلاب**
- ١٢ طالب في البيانات التجريبية، مع بحث وفلترة بالصف والمادة.
- ملف الطالب: بيانات ولي الأمر والمدرسة والمنهج، منحنى تقدّم لستة شهور، نقاط القوة والضعف، سجل الدروس بالملاحظات، الواجبات، وملخص المدفوعات.
- إضافة وتعديل وحذف طالب بفورم فيه تحقق كامل: الصف، المواد، المواعيد الأسبوعية، ورقم ولي الأمر.

**الجدول**
- إضافة حصة فردية، تعليمها كـ «تم»، أو إلغاؤها، والتغيير بينعكس على طول.

**التفاصيل**
- عربي وإنجليزي بضغطة، باتجاه RTL حقيقي وخط Cairo.
- وضع ليلي ونهاري، وتخطيط موبايل بشريط تنقّل سفلي.
- كل التواريخ بتتحسب من النهاردة، فالشاشات دايمًا على الأسبوع والشهر الحاليين.

## اللي لسه

- المدفوعات والتقارير الشهرية والإعدادات ومولّد أوراق العمل وبنك الأسئلة ظاهرين في القائمة، وبيقولوا «قريبًا» لما تفتحهم. اللي اتبنى فعلًا هو لوحة التحكم والطلاب والجدول.
- مفيش باك إند. البيانات في الذاكرة من `MockStudentRepository` و`MockLessonRepository`، فأي تعديل بيروح مع إعادة تحميل الصفحة. الواجهة بتتعامل مع `StudentRepository` و`LessonRepository` كعقود مجرّدة، فاستبدالهم بنداءات HTTP مش هيلمس أي كومبوننت.
- الأسماء والأرقام في البيانات التجريبية وهمية بالكامل، وأرقام التواصل بصيغة واضحة إنها مثال.

## التقنيات

Angular 22 وTypeScript، مع signals وcomputed، وOnPush على كل كومبوننت، وراوتس lazy لكل شاشة، وTailwind CSS 4، وأيقونات Lucide، وVitest للاختبارات.

## تشغيله عندك

```bash
npm install
npm start      # http://localhost:4200
npm run build  # نسخة production في dist/
npm test       # ٤٤ اختبار
```

## الهيكل

```
src/app
  core/       الموديلات، البيانات التجريبية، الـ repositories، وخدمات اللغة والثيم والساعة
  features/   dashboard, students, schedule
  shared/     app-shell, splash-screen
```

## ملاحظة

مشروع شخصي، منشور زي ما هو.

</div>

---

# Teacher Assistant

A workspace for a private science tutor: her students, her weekly schedule, her lesson and homework log, and what her families still owe. Arabic first and right-to-left, with a full English interface.

It was built around a working tutor's requirements in the UAE: grades 4 to 12, ministry, British, American and IB curricula, students across the seven emirates, and fees in dirhams. Because she works across two time zones, the header shows UAE time with Egypt time beside it.

## Screens

| Dashboard | Students |
| --- | --- |
| ![Dashboard](docs/screenshots/dash.webp) | ![Students](docs/screenshots/students.webp) |

| Weekly schedule | Student profile |
| --- | --- |
| ![Weekly schedule](docs/screenshots/schedule.webp) | ![Student profile](docs/screenshots/detail.webp) |

| Mobile |
| --- |
| ![Mobile](docs/screenshots/mobile.webp) |

## What works

**Your day** - today's lessons with their state (live, upcoming, done, canceled), the week's lesson count, the total still owed, and the students who need follow-up; a weekly grid ordered by time and coloured by subject, with week navigation.

**Students** - twelve sample students with search and filters by grade and subject; a profile with the parent's details, school and curriculum, a six-month progress chart, strengths and weak points, a lesson log with notes, homework, and a payment summary; add, edit and delete through a form with full validation.

**Schedule** - add a one-off lesson, mark it done, or cancel it, with the change reflected immediately.

**Throughout** - Arabic and English with one tap and real RTL, Cairo typography, light and dark mode, a mobile layout with bottom navigation, and every date derived from today so the screens always show the current week and month.

## What is not there yet

- Payments, monthly reports, settings, the worksheet generator and the question bank are in the navigation and say "coming soon" when opened. What is built is the dashboard, students and schedule.
- There is no backend. Data lives in memory in `MockStudentRepository` and `MockLessonRepository`, so edits are lost on reload. The UI talks to `StudentRepository` and `LessonRepository` as abstract contracts, so swapping in HTTP calls touches no component.
- All names and numbers in the sample data are fictional, and the contact numbers are obvious placeholders.

## Stack

Angular 22 and TypeScript with signals and computed, OnPush on every component, lazy route-level chunks, Tailwind CSS 4, Lucide icons and Vitest.

## Run it

```bash
npm install
npm start      # http://localhost:4200
npm run build  # production build in dist/
npm test       # 44 tests
```

## Layout

```
src/app
  core/       models, sample data, repositories, and the language, theme and clock services
  features/   dashboard, students, schedule
  shared/     app-shell, splash-screen
```

## Note

Personal project, shared as it is.
