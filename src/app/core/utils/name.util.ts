/** Titles that are not initials, in both languages the app is written in. */
const HONORIFICS = new Set(['ms', 'mr', 'mrs', 'miss', 'dr', 'prof', 'eng', 'ا', 'أ', 'إ', 'م', 'د']);

/**
 * Two letters for an avatar, taken from the name itself: the honorific and the
 * Arabic definite article are dropped, so "أ. سارة المنصوري" gives "سم".
 */
export function initialsOf(name: string): string {
  const parts = name
    .replace(/[أإآ]/g, 'ا')
    .split(/\s+/)
    .map((part) => part.replace(/[.،]/g, '').trim())
    .filter((part) => part.length > 0 && !HONORIFICS.has(part.toLowerCase()));

  const letters = parts.slice(0, 2).map((part) => {
    const core = part.length > 3 ? part.replace(/^ال/, '') : part;
    return core[0] ?? '';
  });

  return letters.join('') || (name.trim()[0] ?? '');
}
