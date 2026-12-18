# Kuladeep Allam: portfolio site

A personal portfolio, built from specs and deployed only after its gates pass.

- Specs: [`requirements.md`](.kiro/specs/portfolio-site/requirements.md), [`design.md`](.kiro/specs/portfolio-site/design.md), [`tasks.md`](.kiro/specs/portfolio-site/tasks.md), and [`content-outline.md`](.kiro/specs/portfolio-site/content-outline.md).
- Workflow: [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
- The site explains the same process to visitors on its `/built/` page.

## Stack

Astro 7 with strict TypeScript. Pages are static HTML. React is used for one island, the RAG pipeline stepper. Styling is plain CSS with custom properties. Fonts are self-hosted from npm packages. There are no third-party scripts, trackers, or font CDNs.

## Run it

Node 24 is what CI uses.

```sh
npm ci
npm run dev        # http://localhost:4321
npm run build      # writes dist/
npm run preview    # serves dist/
```

## Gates

CI runs these in order on every pull request and every push to `main`. A push to `main` deploys only if all seven pass.

| # | Gate | Command | Fails when |
|---|---|---|---|
| 1 | Type check | `npm run check:types` | Any type error in a page, component, script, or test |
| 2 | Build | `npm run build` | A case study breaks its schema or lacks a Problem, Approach, or Outcome section |
| 3 | Content guard | `npm run check:content` | A built page contains "TODO" or a phone number, the resume PDF contains a phone number, or a launch item is missing |
| 4 | Smoke test and accessibility scan | `npm run test:smoke` | A page fails to load, required content is missing, a request leaves the origin, or axe reports a WCAG 2.2 AA violation |
| 5 | Link check | `npm run check:links` | Any link or anchor is broken. LinkedIn is skipped, because it rejects automated requests |
| 6 | Lighthouse | `npm run check:lighthouse` | Any of the four categories scores below 95 with mobile emulation on the home page, the RAG case study, or `/built/` |
| 7 | Portability build | `npm run check:base-path` | The site, rebuilt under a different base path, has a broken link |

Gates 3 to 7 read `dist/`, so build first. `npm run verify` runs all seven.

The smoke test and Lighthouse drive the Chrome that is installed on the machine. Nothing is downloaded.

### Launch items

The content guard fails until both of these are in place, so the first deploy waits for them:

1. `public/resume.pdf`: a copy of the resume without the phone number. The download links appear once the file exists.
2. The Credly URL: paste it into `CREDLY_URL` in `site.config.ts`. The certification links to it once it is set.

For local work before then, run the guard with the two items as warnings:

```sh
npm run check:content -- --allow-incomplete
```

## Change the content

- **Add a case study:** add a Markdown file to `src/content/work/`. Its frontmatter is validated by the schema in `src/content.config.ts`, and its body needs three `##` headings: Problem, Approach, Outcome. The home page list and the `/work/<file-name>/` page pick it up. No component changes.
- **Everything else on the home page:** `src/data/profile.ts`.
- **The RAG stepper's stages:** `src/data/rag-stages.ts`.
- **The Open Graph image:** after changing the name or the hero headline, run `npm run build && npm run og` and commit `public/og.png`.

Every fact on the site comes from the resume, as transcribed in `content-outline.md`. Gaps are marked `TODO` in the source and never render.

## Configuration

`site.config.ts` is the only place that knows where the site lives.

| Variable | Use | Default |
|---|---|---|
| `SITE_URL` | Origin for canonical URLs, Open Graph tags, the sitemap, and `robots.txt` | `http://localhost:4321` |
| `BASE_PATH` | Path the site is served under | `/` |
| `REPO_URL` | Repository that `/built/` links to for the specs and the workflow | Unset: the files are named but not linked |
| `REPO_BRANCH` | Branch those links point at | `main` |
| `CREDLY_URL` | Overrides the constant in `site.config.ts` | Unset |

In GitHub Actions the workflow sets `SITE_URL` and `BASE_PATH` from the repository's Pages settings and `REPO_URL` from the repository itself, so no username or domain is written in the source.

## Deploy

For the first deploy, `bash scripts/first-deploy.sh` walks through the steps below one at a time. It checks the machine, adds the two launch items, runs the gates, and pushes only when you confirm. On Windows, run it in Git Bash. It is safe to stop and run again.

GitHub Pages, through the workflow:

1. Create the repository on GitHub. For a site served from the root, name it `<username>.github.io`.
2. In the repository's Settings, under Pages, set the source to "GitHub Actions". Do this before the first push: the workflow reads the site's address from that setting.
3. Add the two launch items above.
4. Push `main`. The `verify` job runs the gates and the `deploy` job publishes the build that passed them.

A custom domain is set in the same Pages settings and needs no code change.

Moving to another static host means setting `SITE_URL` and `BASE_PATH` there and replacing the `deploy` job. Pages and components do not change.
