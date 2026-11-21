import { tokenize } from './ai/bm25';

type Source = { label: string; href: string; terms: readonly string[] };

/**
 * Finds where a skill appears in roles and projects by comparing word stems,
 * so "Python" matches "Python automation" and "Large Language Models" matches
 * "Large language models".
 */
export function findEvidence(skill: string, sources: Source[]): { label: string; href: string }[] {
  const target = tokenize(skill);
  if (!target.length) return [];
  const seen = new Set<string>();
  const out: { label: string; href: string }[] = [];
  for (const source of sources) {
    const hit = source.terms.some((term) => {
      const tokens = tokenize(term);
      return target.every((t) => tokens.includes(t));
    });
    if (hit && !seen.has(source.label)) {
      seen.add(source.label);
      out.push({ label: source.label, href: source.href });
    }
  }
  return out;
}
