import { initialsOf } from './name.util';

describe('initialsOf', () => {
  it('skips the honorific and uses the first two names', () => {
    expect(initialsOf('أ. هاجر الغندور')).toBe('هغ');
    expect(initialsOf('Ms. Hager Elghandour')).toBe('HE');
  });

  it('handles a single name', () => {
    expect(initialsOf('هاجر')).toBe('ه');
  });

  it('falls back to the first letter when everything is punctuation', () => {
    expect(initialsOf('أ.')).toBe('أ');
  });
});
