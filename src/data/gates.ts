/**
 * The gates that run before a deploy, in order. Shown on /built/ and counted in the footer.
 * The source of truth for what runs is .github/workflows/deploy.yml; the smoke test
 * checks that every script named here exists in package.json and runs in the workflow.
 */

export interface Gate {
  name: string;
  /** npm script that runs it. */
  script: string;
  /** One sentence: what makes the gate fail. */
  failsWhen: string;
}

export const gates: readonly Gate[] = [
  {
    name: 'Type check',
    script: 'check:types',
    failsWhen: 'Fails on any type error in a page, component, or script.',
  },
  {
    name: 'Build',
    script: 'build',
    failsWhen: 'Fails when a case study breaks its schema or lacks a Problem, Approach, or Outcome section.',
  },
  {
    name: 'Content guard',
    script: 'check:content',
    failsWhen:
      'Fails when a built page contains placeholder text or a phone number, when the resume PDF contains a phone number, or when the resume PDF or the certification link is missing.',
  },
  {
    name: 'Smoke test and accessibility scan',
    script: 'test:smoke',
    failsWhen:
      'Fails when a page does not load, required content is missing, a request leaves this site’s origin, or axe reports a WCAG 2.2 AA violation in either theme.',
  },
  {
    name: 'Link check',
    script: 'check:links',
    failsWhen: 'Fails when an internal link or anchor is broken, or an external link fails.',
  },
  {
    name: 'Lighthouse',
    script: 'check:lighthouse',
    failsWhen:
      'Fails when performance, accessibility, best practices, or SEO scores below 95 with mobile emulation on the home page, a case study, or this page.',
  },
  {
    name: 'Portability build',
    script: 'check:base-path',
    failsWhen: 'Fails when the site, rebuilt under a different base path, has a broken link.',
  },
];
