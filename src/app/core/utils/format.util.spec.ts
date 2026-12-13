import {
  dayKey,
  egyptOffsetHours,
  fmtDayDateYear,
  fmtMoney,
  fmtMonthKey,
  fmtNumber,
  fmtTime,
  monthKeyOf,
  recentMonthIndexes,
  timeOfDay,
  uaeTime,
  zoned,
} from './format.util';

const DAY = 86_400_000;

describe('monthKeyOf / dayKey', () => {
  it('formats the UAE month and day for a timestamp', () => {
    const noon = uaeTime(2026, 0, 15, 12);
    expect(monthKeyOf(noon)).toBe('2026-01');
    expect(dayKey(noon)).toBe('2026-01-15');
  });

  it('pads single-digit months and days', () => {
    const early = uaeTime(2026, 8, 5, 9);
    expect(monthKeyOf(early)).toBe('2026-09');
    expect(dayKey(early)).toBe('2026-09-05');
  });

  it('keeps a late-evening UAE time on the same UAE day', () => {
    const late = uaeTime(2026, 11, 31, 23, 30);
    expect(dayKey(late)).toBe('2026-12-31');
    expect(monthKeyOf(late)).toBe('2026-12');
  });
});

describe('uaeTime / zoned', () => {
  it('round-trips a wall-clock time through the UAE offset', () => {
    const ms = uaeTime(2026, 5, 10, 8, 45);
    const d = zoned(ms, 'uae');
    expect(d.getUTCHours()).toBe(8);
    expect(d.getUTCMinutes()).toBe(45);
    expect(d.getUTCDate()).toBe(10);
  });

  it('treats midnight as the start of that UAE day', () => {
    const midnight = uaeTime(2026, 2, 1, 0);
    const d = zoned(midnight, 'uae');
    expect(d.getUTCHours()).toBe(0);
    expect(dayKey(midnight)).toBe('2026-03-01');
  });
});

describe('egyptOffsetHours', () => {
  it('is +2 in winter', () => {
    expect(egyptOffsetHours(uaeTime(2026, 0, 15, 12))).toBe(2);
    expect(egyptOffsetHours(uaeTime(2026, 11, 15, 12))).toBe(2);
  });

  it('is +3 in summer', () => {
    expect(egyptOffsetHours(uaeTime(2026, 6, 15, 12))).toBe(3);
    expect(egyptOffsetHours(uaeTime(2026, 4, 15, 12))).toBe(3);
  });
});

describe('recentMonthIndexes', () => {
  it('ends on the current month', () => {
    const current = zoned(Date.now(), 'uae').getUTCMonth();
    const months = recentMonthIndexes(6);
    expect(months).toHaveLength(6);
    expect(months[months.length - 1]).toBe(current);
  });

  it('walks backwards one month at a time and wraps the year', () => {
    const months = recentMonthIndexes(3, uaeTime(2026, 0, 20, 12));
    expect(months).toEqual([10, 11, 0]);
  });

  it('accepts an explicit reference date', () => {
    expect(recentMonthIndexes(2, uaeTime(2026, 6, 1, 12))).toEqual([5, 6]);
  });
});

describe('formatters', () => {
  it('formats money in both languages', () => {
    expect(fmtNumber(29750)).toBe('29,750');
    expect(fmtMoney(29750, 'ar')).toBe('29,750 ج.م');
    expect(fmtMoney(29750, 'en')).toBe('EGP 29,750');
  });

  it('formats a clock time with the right meridiem', () => {
    expect(fmtTime(uaeTime(2026, 0, 1, 14, 30), 'uae', 'ar')).toBe('2:30 م');
    expect(fmtTime(uaeTime(2026, 0, 1, 14, 30), 'uae', 'en')).toBe('2:30 PM');
    expect(fmtTime(uaeTime(2026, 0, 1, 0, 5), 'uae', 'en')).toBe('12:05 AM');
  });

  it('formats a month key and a day with a year', () => {
    expect(fmtMonthKey('2026-12', 'ar')).toBe('ديسمبر 2026');
    const label = fmtDayDateYear(uaeTime(2026, 11, 13, 12), 'ar');
    expect(label).toContain('2026');
    expect(label).toContain('ديسمبر');
  });

  it('builds a time-of-day value that formats back to the same clock time', () => {
    expect(fmtTime(timeOfDay(9, 15), 'uae', 'en')).toBe('9:15 AM');
  });

  it('adds whole days to a UAE timestamp without drifting', () => {
    const start = uaeTime(2026, 0, 1, 0);
    expect(dayKey(start + DAY)).toBe('2026-01-02');
  });
});
