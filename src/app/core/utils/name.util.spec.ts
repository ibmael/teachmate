import { initialsOf } from './name.util';

describe('initialsOf', () => {
  it('skips the honorific and uses the first two names', () => {
    expect(initialsOf('أ. سارة المنصوري')).toBe('سم');
    expect(initialsOf('Ms. Sara Ahmed')).toBe('SA');
  });

  it('handles a single name', () => {
    expect(initialsOf('سارة')).toBe('س');
  });

  it('falls back to the first letter when everything is punctuation', () => {
    expect(initialsOf('أ.')).toBe('أ');
  });
});
