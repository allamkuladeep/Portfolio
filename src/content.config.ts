import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Case studies. One Markdown file per entry in src/content/work/.
 * To add one: add a file. The home page list and the /work/<file-name>/ page pick it up.
 * The body must have three h2 headings: Problem, Approach, Outcome (checked in src/lib/work.ts).
 */
const work = defineCollection({
  loader: glob({ base: './src/content/work', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string().min(1),
    /** One sentence. Used on the home page list and as the meta description. */
    summary: z.string().min(1).max(160),
    /** Position in the list, starting at 1. */
    order: z.number().int().positive(),
    employer: z.string().min(1),
    /** Job title, as on the resume. */
    role: z.string().min(1),
    /** Role dates, as on the resume. Leave out when the resume does not date the project. */
    period: z.string().optional(),
    stack: z.array(z.string().min(1)).min(1),
    /** Outcome figures from the resume. The first one shows on the home page list. */
    figures: z
      .array(z.object({ value: z.string().min(1), label: z.string().min(1) }))
      .min(1)
      .max(3),
    /** Which diagram component to render, if any. */
    diagram: z.enum(['rag', 'spec-harness', 'evolve']).optional(),
  }),
});

export const collections = { work };
