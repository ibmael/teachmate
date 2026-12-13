import { Component, HostListener, ChangeDetectionStrategy, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  LucideCalendarDays,
  LucideDynamicIcon,
  LucideFileBarChart,
  LucideFlaskConical,
  LucideLanguages,
  LucideLayoutDashboard,
  LucideLayoutGrid,
  LucideLibrary,
  LucideMoon,
  LucidePanelLeft,
  LucideSettings,
  LucideSparkles,
  LucideSun,
  LucideUsers,
  LucideWallet,
  LucideX,
  type LucideIconData,
} from '@lucide/angular';

import { teacherName } from '../../../core/data/tutor-mock.data';
import { SettingsRepository } from '../../../core/repositories/settings.repository';
import { initialsOf } from '../../../core/utils/name.util';
import { TEACHER_TITLE } from '../../../core/models/tutor.model';
import { ClockService } from '../../../core/services/clock.service';
import { I18nService } from '../../../core/services/i18n.service';
import { NoticeService } from '../../../core/services/notice.service';
import { ThemeService } from '../../../core/services/theme.service';

type NavPath =
  | '/'
  | '/students'
  | '/schedule'
  | '/worksheets'
  | '/question-bank'
  | '/payments'
  | '/reports'
  | '/settings';

interface NavItem {
  to: NavPath;
  ar: string;
  en: string;
  shortAr: string;
  shortEn: string;
  icon: LucideIconData;
  implemented?: boolean;
}

interface NavGroup {
  ar: string;
  en: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    ar: 'عام',
    en: 'General',
    items: [
      {
        to: '/',
        ar: 'لوحة التحكم',
        en: 'Dashboard',
        shortAr: 'الرئيسية',
        shortEn: 'Home',
        icon: LucideLayoutDashboard.icon,
        implemented: true,
      },
    ],
  },
  {
    ar: 'التدريس',
    en: 'Teaching',
    items: [
      {
        to: '/students',
        ar: 'الطلاب',
        en: 'Students',
        shortAr: 'الطلاب',
        shortEn: 'Students',
        icon: LucideUsers.icon,
        implemented: true,
      },
      {
        to: '/schedule',
        ar: 'الجدول الأسبوعي',
        en: 'Weekly schedule',
        shortAr: 'الجدول',
        shortEn: 'Schedule',
        icon: LucideCalendarDays.icon,
        implemented: true,
      },
    ],
  },
  {
    ar: 'المحتوى',
    en: 'Content',
    items: [
      {
        to: '/worksheets',
        ar: 'مولّد أوراق العمل',
        en: 'Worksheet generator',
        shortAr: 'أوراق العمل',
        shortEn: 'Worksheets',
        icon: LucideSparkles.icon,
        implemented: true,
      },
      {
        to: '/question-bank',
        ar: 'بنك الأسئلة',
        en: 'Question bank',
        shortAr: 'بنك الأسئلة',
        shortEn: 'Questions',
        icon: LucideLibrary.icon,
        implemented: true,
      },
    ],
  },
  {
    ar: 'الإدارة',
    en: 'Admin',
    items: [
      {
        to: '/payments',
        ar: 'المدفوعات',
        en: 'Payments',
        shortAr: 'المدفوعات',
        shortEn: 'Payments',
        icon: LucideWallet.icon,
        implemented: true,
      },
      {
        to: '/reports',
        ar: 'التقارير الشهرية',
        en: 'Monthly reports',
        shortAr: 'التقارير',
        shortEn: 'Reports',
        icon: LucideFileBarChart.icon,
        implemented: true,
      },
      {
        to: '/settings',
        ar: 'الإعدادات',
        en: 'Settings',
        shortAr: 'الإعدادات',
        shortEn: 'Settings',
        icon: LucideSettings.icon,
        implemented: true,
      },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);
const MOBILE_MAIN_PATHS = new Set<NavPath>(['/', '/students', '/schedule', '/worksheets']);

@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    LucideDynamicIcon,
    LucideFlaskConical,
    LucidePanelLeft,
    LucideLanguages,
    LucideSun,
    LucideMoon,
    LucideLayoutGrid,
    LucideX,
  ],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly theme = inject(ThemeService);
  protected readonly clock = inject(ClockService);
  protected readonly noticeService = inject(NoticeService);
  private readonly router = inject(Router);
  private readonly settingsRepo = inject(SettingsRepository);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  protected readonly currentPageTitle = computed(() => {
    const url = this.currentUrl();
    if (url.startsWith('/students')) {
      return this.i18n.t('الطلاب', 'Students');
    }
    if (url.startsWith('/schedule')) {
      return this.i18n.t('الجدول الأسبوعي', 'Weekly schedule');
    }
    if (url.startsWith('/payments')) {
      return this.i18n.t('المدفوعات', 'Payments');
    }
    if (url.startsWith('/reports')) {
      return this.i18n.t('التقارير الشهرية', 'Monthly reports');
    }
    if (url.startsWith('/settings')) {
      return this.i18n.t('الإعدادات', 'Settings');
    }
    if (url.startsWith('/questions') || url.startsWith('/question-bank')) {
      return this.i18n.t('بنك الأسئلة', 'Question bank');
    }
    if (url.startsWith('/worksheets')) {
      return this.i18n.t('مولّد أوراق العمل', 'Worksheet generator');
    }
    return this.i18n.t('لوحة التحكم', 'Dashboard');
  });

  protected readonly collapsed = signal(false);
  protected readonly mobileMoreOpen = signal(false);

  protected readonly navGroups = NAV_GROUPS;
  protected readonly mobileMainItems = ALL_ITEMS.filter((item) => MOBILE_MAIN_PATHS.has(item.to));
  protected readonly mobileExtraItems = ALL_ITEMS.filter((item) => !MOBILE_MAIN_PATHS.has(item.to));

  protected readonly teacherDisplayName = computed(() =>
    teacherName(this.settingsRepo.settings(), this.i18n.lang()),
  );
  protected readonly teacherTitle = computed(() => TEACHER_TITLE[this.i18n.lang()]);
  protected readonly teacherInitials = computed(() =>
    initialsOf(this.teacherDisplayName()),
  );

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.mobileMoreOpen.set(false);
  }

  protected toggleSidebar(): void {
    this.collapsed.update((c) => !c);
  }

  protected openMobileMore(): void {
    this.mobileMoreOpen.set(true);
  }

  protected closeMobileMore(): void {
    this.mobileMoreOpen.set(false);
  }

  protected notifyUpcoming(item: NavItem): void {
    this.mobileMoreOpen.set(false);
    const label = this.i18n.lang() === 'en' ? item.en : item.ar;
    this.noticeService.show(
      this.i18n.t(`${label} — قريبًا`, `${label} — Coming soon`),
      this.i18n.t(
        'سيتم بناء هذه الصفحة في الخطوات القادمة.',
        'This feature will be implemented in an upcoming step.',
      ),
    );
  }
}
