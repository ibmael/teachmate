import { feeReminderText, parentReportText, whatsAppUrl } from './contact.util';

describe('contact helpers', () => {
  it('builds a WhatsApp link from digits only, with the text encoded', () => {
    expect(whatsAppUrl('+971 50 000 0001', 'a & b')).toBe('https://wa.me/971500000001?text=a%20%26%20b');
  });

  it('puts the balance in the reminder', () => {
    const r = { parent: 'Mona', student: 'Saif', month: 'May', balance: 'EGP 500', teacher: 'Sara' };
    expect(feeReminderText(r, 'en')).toContain('EGP 500 outstanding');
  });

  it('leaves out report lines that have no data', () => {
    const base = { parent: 'Mona', student: 'Saif', month: 'May', teacher: 'Sara', lessonsDone: 3 };
    const empty = { lessonsCanceled: 0, score: 0, homeworkSolved: 0, homeworkMarked: 0, lastNote: '' };
    expect(parentReportText({ ...base, ...empty }, 'en').split('\n')).toHaveLength(3);
    const full = { lessonsCanceled: 1, score: 80, homeworkSolved: 2, homeworkMarked: 3, lastNote: 'Good' };
    expect(parentReportText({ ...base, ...full }, 'en')).toContain('2 of 3');
  });
});
