/**
 * The one place that knows where the site lives and how to reach its owner.
 *
 * Moving to another static host means setting SITE_URL and BASE_PATH there
 * (and swapping the deploy job). No page or component changes.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';

// TODO(owner): paste the Credly badge URL between the quotes. Until then the
// certification renders without a link and the content guard blocks the deploy.
const CREDLY_URL = '';

const env = (key: string): string | undefined => {
  const value = process.env[key]?.trim();
  return value ? value : undefined;
};

/** "/", "/preview" and "preview/" all become a path with a slash at both ends. */
const withSlashes = (path: string): string => {
  const trimmed = path.replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
};

export const site = {
  /** Origin the site is served from, without a trailing slash. */
  url: (env('SITE_URL') ?? 'http://localhost:4321').replace(/\/+$/, ''),
  /** Path the site is served under. "/" for a user site or a custom domain. */
  base: withSlashes(env('BASE_PATH') ?? '/'),
  /** Repository that holds the specs and the workflow. CI sets it; local builds leave it unset. */
  repoUrl: env('REPO_URL')?.replace(/\/+$/, ''),
  repoBranch: env('REPO_BRANCH') ?? 'main',

  email: 'allamkuladeep@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/allamkuladeep',
  linkedinLabel: 'linkedin.com/in/allamkuladeep',
  credlyUrl: env('CREDLY_URL') ?? CREDLY_URL,

  // TODO(owner): add public/resume.pdf, a copy of the resume without the phone number.
  /** The download link renders only when the file is there. */
  hasResume: existsSync(join(process.cwd(), 'public', 'resume.pdf')),
} as const;
