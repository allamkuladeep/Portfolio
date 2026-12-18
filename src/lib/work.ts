import { getCollection, render, type CollectionEntry } from 'astro:content';

export type CaseStudy = CollectionEntry<'work'>;

/** Every case study has exactly these sections, in this order. */
const REQUIRED_SECTIONS = ['Problem', 'Approach', 'Outcome'] as const;

/** All case studies, in the order they are featured. */
export async function getCaseStudies(): Promise<CaseStudy[]> {
  const entries = await getCollection('work');
  const sorted = [...entries].sort((a, b) => a.data.order - b.data.order);

  const seen = new Map<number, string>();
  for (const entry of sorted) {
    const clash = seen.get(entry.data.order);
    if (clash) {
      throw new Error(`Case studies "${clash}" and "${entry.id}" both have order ${entry.data.order}.`);
    }
    seen.set(entry.data.order, entry.id);
  }
  return sorted;
}

/** Renders the Markdown body. Throws, and so fails the build, if a section is missing or out of order. */
export async function renderCaseStudy(entry: CaseStudy) {
  const rendered = await render(entry);
  const sections = rendered.headings.filter((heading) => heading.depth === 2).map((heading) => heading.text);
  const ok =
    sections.length === REQUIRED_SECTIONS.length && REQUIRED_SECTIONS.every((name, index) => sections[index] === name);
  if (!ok) {
    throw new Error(
      `Case study "${entry.id}" must have exactly these h2 sections, in order: ${REQUIRED_SECTIONS.join(', ')}. ` +
        `Found: ${sections.join(', ') || 'none'}.`,
    );
  }
  return rendered;
}

export const workPath = (entry: CaseStudy): string => `work/${entry.id}/`;

export const twoDigits = (n: number): string => String(n).padStart(2, '0');
