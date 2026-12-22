<div dir="rtl">

# مساعد المعلّم

تطبيق لمعلّمة علوم خاصة: طلابها وجدولها الأسبوعي وسجل دروسها وواجباتها ومستحقاتها، وبنك أسئلتها، ومولّد أوراق عمل — بالعربي من اليمين لليسار مع نسخة إنجليزية كاملة.

اتبنى على متطلبات معلّمة بتشتغل فعلًا في الإمارات: صفوف من الرابع للثاني عشر، مناهج وزارية وبريطانية وأمريكية وIB، طلاب من الإمارات السبع، وحصص بالاسم والوقت والمستحقات بالدرهم. وبما إنها بين توقيتين، الهيدر بيعرض توقيت الإمارات وجنبه توقيت مصر.

كل حاجة بتتعدّل في التطبيق بتتحفظ على الجهاز نفسه، فمفيش سيرفر ولا اشتراك ولا إنترنت مطلوب بعد أول تحميل.

## الشاشات

| لوحة التحكم | الطلاب |
| --- | --- |
| ![لوحة التحكم](docs/screenshots/dash.webp) | ![الطلاب](docs/screenshots/students.webp) |

| الجدول الأسبوعي | ملف الطالب |
| --- | --- |
| ![الجدول الأسبوعي](docs/screenshots/schedule.webp) | ![ملف الطالب](docs/screenshots/detail.webp) |

| المدفوعات | التقارير الشهرية |
| --- | --- |
| ![المدفوعات](docs/screenshots/payments.webp) | ![التقارير](docs/screenshots/reports.webp) |

| بنك الأسئلة | مولّد أوراق العمل |
| --- | --- |
| ![بنك الأسئلة](docs/screenshots/questions.webp) | ![أوراق العمل](docs/screenshots/worksheets.webp) |

| الإعدادات | الموبايل |
| --- | --- |
| ![الإعدادات](docs/screenshots/settings.webp) | ![الموبايل](docs/screenshots/mobile.webp) |

## اللي شغال

**يومك**
- لوحة التحكم: دروس النهاردة بحالتها (جارٍ الآن، قادم، تم، أُلغي)، عدد دروس الأسبوع، إجمالي المستحقات للشهر الحالي، والطلاب اللي محتاجين متابعة.
- جدول أسبوعي بالحصص مرتّبة بالوقت ومتلوّنة بالمادة، وتنقّل بين الأسابيع، مع إضافة حصة فردية وتعليمها كـ «تم» أو إلغائها أو إرجاعها بعد الإلغاء.

**الطلاب**
- بحث وفلترة بالصف والمادة ولغة الشرح.
- ملف الطالب: بيانات ولي الأمر والمدرسة والمنهج، منحنى تقدّم لستة شهور، نقاط القوة والضعف، سجل الدروس بالملاحظات، الواجبات، وملخص المدفوعات.
- كتابة ملاحظة وتقييم لكل درس، وإضافة واجبات بموعد تسليم وتقييم حلها.
- مراسلة ولي الأمر أو تجهيز تقرير الشهر أو تذكير بالمستحقات في واتساب؛ الرسالة بتتجهّز والمعلّمة هي اللي بتبعت.
- إضافة وتعديل وحذف بفورم فيه تحقق كامل: الصف، المواد، المواعيد الأسبوعية، ورقم ولي الأمر.

**الفلوس**
- شاشة مدفوعات لكل شهر: إجمالي الشهر والمحصّل والمتبقي ونسبة التحصيل، فلترة بالحالة، وصف لكل طالب بحصصه وسعره والمتبقي عليه.
- تسجيل دفعة بالمبلغ وطريقة الدفع (إنستاباي، فودافون كاش، كاش) والتاريخ، والحالة بتتحدّث على طول (مدفوع، جزئي، متأخر، مستحق).
- تقرير شهري: إيراد الشهر ومحصّله، عدد الحصص بحالتها ونسبة الإتمام، رسم لستة شهور، تفصيل لكل طالب ولكل مادة، وزرار طباعة بيطبع التقرير لوحده.

**المحتوى**
- بنك أسئلة كامل: إضافة وتعديل وحذف، بمادة وصف وموضوع ومستوى ونوع (اختيار من متعدد، صح/خطأ، مقالي قصير)، والنص والإجابة بالعربي والإنجليزي.
- مولّد أوراق عمل: اختار المادة والصف والمستوى والمواضيع وعدد الأسئلة، والتطبيق يطلّع ورقة جاهزة للطباعة بترويسة المعلّمة والتاريخ وخانة اسم الطالب، مع ورقة إجابات اختيارية.

**التفاصيل**
- كل البيانات محفوظة على الجهاز: الطلاب والحصص والمدفوعات والأسئلة والإعدادات، وأي تعديل بيفضل بعد ما تقفل الصفحة.
- إعدادات: اسم المعلّمة بالعربي والإنجليزي، رقم واتساب، سعر الحصة الافتراضي، وسعر خاص لكل طالب.
- تصدير نسخة JSON من كل البيانات واستعادتها، وإرجاع البيانات التجريبية بضغطة.
- عربي وإنجليزي بضغطة، واتجاه RTL حقيقي، وخط Cairo، ووضع ليلي ونهاري، وتخطيط موبايل بشريط تنقّل سفلي.
- كل التواريخ بتتحسب من النهاردة، فالشاشات دايمًا على الأسبوع والشهر الحاليين.

## اللي لسه

- مفيش سيرفر ومفيش مزامنة بين الأجهزة: البيانات على المتصفح اللي بتستخدمه، ونسخة JSON هي وسيلة النقل بينهم. الطبقة بين الواجهة والبيانات عقود مجرّدة (`StudentRepository`, `LessonRepository`, `PaymentRepository`, `QuestionRepository`, `SettingsRepository`)، فاستبدالها بنداءات HTTP مش هيلمس أي كومبوننت.
- الطباعة بتطلع من المتصفح (Print / Save as PDF)، مفيش تصدير PDF من داخل التطبيق.
- مفيش بوابة لولي الأمر، وورقة العمل بتتبعت كملف PDF من شاشة الطباعة مش من داخل التطبيق.
- الأسماء والأرقام في البيانات التجريبية وهمية بالكامل، وأرقام التواصل بصيغة واضحة إنها مثال.

## التقنيات

Angular 22 وTypeScript، مع signals وcomputed، وOnPush على كل كومبوننت، وراوتس lazy لكل شاشة، وTailwind CSS 4، وأيقونات Lucide، وVitest للاختبارات. التخزين على الجهاز عبر `StorageService` واحد بيكتب ويقرأ في `localStorage` بأمان، وكل المتاجر بتقرأ منه وبتكتب فيه.

## تشغيله عندك

```bash
npm install
npm start      # http://localhost:4200
npm run build  # نسخة production في dist/
npm test       # ١١٦ اختبار
```

## الهيكل

```
src/app
  core/
    data/          البيانات التجريبية وحسابات المدفوعات والتقارير وأوراق العمل
    models/        الأنواع: الطالب، الحصة، الدفعة، السؤال
    repositories/  عقود البيانات + تنفيذ محلي لكل واحد
    services/      اللغة والثيم والساعة والتنبيهات
    storage/       المكان الوحيد اللي بيكتب على الجهاز
    utils/         التنسيق والتواريخ والأحرف الأولى
  features/    dashboard, students, schedule, payments, reports, questions, worksheets, settings
  shared/      app-shell, splash-screen
```

## ملاحظة

مشروع شخصي، منشور زي ما هو.

</div>

---

# Teacher Assistant

A workspace for a private science tutor: her students, her weekly schedule, her lesson and homework log, what her families still owe, her question bank and a worksheet generator. Arabic first and right-to-left, with a full English interface.

It was built around a working tutor's requirements in the UAE: grades 4 to 12, ministry, British, American and IB curricula, students across the seven emirates, and fees in dirhams. Because she works across two time zones, the header shows UAE time with Egypt time beside it.

Everything edited in the app is stored on the device, so there is no server, no subscription and no network needed after the first load.

## Screens

| Dashboard | Students |
| --- | --- |
| ![Dashboard](docs/screenshots/dash.webp) | ![Students](docs/screenshots/students.webp) |

| Weekly schedule | Student profile |
| --- | --- |
| ![Weekly schedule](docs/screenshots/schedule.webp) | ![Student profile](docs/screenshots/detail.webp) |

| Payments | Monthly reports |
| --- | --- |
| ![Payments](docs/screenshots/payments.webp) | ![Monthly reports](docs/screenshots/reports.webp) |

| Question bank | Worksheet generator |
| --- | --- |
| ![Question bank](docs/screenshots/questions.webp) | ![Worksheet generator](docs/screenshots/worksheets.webp) |

| Settings | Mobile |
| --- | --- |
| ![Settings](docs/screenshots/settings.webp) | ![Mobile](docs/screenshots/mobile.webp) |

## What works

**Your day** - today's lessons with their state (live, upcoming, done, canceled), the week's count, what the current month is still owed and who needs follow-up; a weekly grid ordered by time and coloured by subject with week navigation, plus one-off lessons, marking done and cancelling.

**Students** - search and filters by grade, subject and teaching language; a profile with the parent's details, school and curriculum, a six-month progress chart, strengths and weak points, a lesson log with notes, homework and a payment summary; add, edit and delete through a form with full validation. Notes and ratings are written per lesson, homework is set with a due date and marked, and a message, a monthly report or a fee reminder opens in WhatsApp ready for the tutor to send.

**Money** - a payments screen per month with billed, collected, outstanding and collection rate, status filters and a row per student; recording a payment with amount, method (InstaPay, Vodafone Cash, cash) and date, with the state recalculated immediately; a monthly report with the month's revenue, lesson counts and completion rate, a six-month chart, per-student and per-subject breakdowns, and a print button that prints the report alone.

**Content** - a full question bank: create, edit and delete questions with subject, grade, topic, level and type (multiple choice, true/false, short answer), with question and answer in Arabic and English; a worksheet generator that samples the bank by subject, grade, level, topics and count and renders a printable sheet with the tutor's name, the date, a name line and an optional answer key.

**Throughout** - students, lessons, payments, questions and settings are stored on the device and survive a reload; a settings screen for the tutor's names, WhatsApp number, default rate and a rate per student; a JSON backup that can be restored, and a one-click restore of the sample data; Arabic and English with real RTL and Cairo typography; light and dark mode; a mobile layout with bottom navigation; and every date derived from today.

## What is not there yet

- No server and no sync between devices: the data lives in the browser you use, and the JSON export is how you move it. The UI talks to abstract contracts (`StudentRepository`, `LessonRepository`, `PaymentRepository`, `QuestionRepository`, `SettingsRepository`), so swapping in HTTP calls touches no component.
- Printing goes through the browser (Print / Save as PDF); there is no PDF export inside the app.
- No parent portal, and a worksheet is shared as a PDF from the print dialog rather than from inside the app.
- All names and numbers in the sample data are fictional, and the contact numbers are obvious placeholders.

## Stack

Angular 22 and TypeScript with signals and computed, OnPush on every component, lazy route-level chunks, Tailwind CSS 4, Lucide icons and Vitest. Persistence goes through one `StorageService` that reads and writes `localStorage` defensively, behind each store.

## Run it

```bash
npm install
npm start      # http://localhost:4200
npm run build  # production build in dist/
npm test       # 116 tests
```

## Layout

```
src/app
  core/
    data/          sample data, payment, report and worksheet calculations
    models/        student, lesson, payment and question types
    repositories/  the data contracts plus one local implementation each
    services/      language, theme, clock and notices
    storage/       the only place that touches device storage
    utils/         formatting, dates and initials
  features/    dashboard, students, schedule, payments, reports, questions, worksheets, settings
  shared/      app-shell, splash-screen
```

## Note

Personal project, shared as it is.
