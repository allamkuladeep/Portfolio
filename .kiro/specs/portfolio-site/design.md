# Design: portfolio site

Status: approved by the owner on 2026-12-17, with direction A and the defaults in section 10.
Implements: `requirements.md`

## 1. Stack

Astro 7 with strict TypeScript, and React only for interactive islands. The site is five case studies and a handful of sections, so static HTML with one small island fits it. No other stack is clearly better for this job, so the brief's choice stands.

| Concern | Choice | Reason |
|---|---|---|
| Pages | Astro, static output | Ships HTML with no client JavaScript by default (R8.1) |
| Interactivity | One React island, `RagStepper` | The only component that needs client state (R2.4) |
| Case studies | Astro content collection, Zod schema | Typed entries; a bad entry fails the build (R2.6) |
| Styling | Plain CSS with custom properties | Two themes from one token set; no runtime (R5.2) |
| Fonts | Font files from Fontsource npm packages, Latin subset, served by Astro's fonts API with its local provider | No font CDN (R8.2); the API also generates metric-matched fallbacks, which limits layout shift |
| Sitemap | `@astrojs/sitemap` | R7.4 |
| Tests | Playwright with axe | Smoke test and accessibility scan in one run (R6) |
| Link check | linkinator | An npm tool, so the same command runs locally and in CI |
| Lighthouse | Lighthouse CI with assertions | Fails the job below 95 (R10.2) |

## 2. Pages

| Route | Content |
|---|---|
| `/` | Hero, scale figures, case-study index, About, Skills, Experience, Certification, Contact |
| `/work/<slug>/` | One page per case study: Problem, Approach, Outcome, and a diagram for the first three |
| `/built/` | How this site was built: links to the specs and the CI workflow, the gate list, and who did what |
| `/404` | Not found |

The home page order follows the one-minute reader: who, scale, work, then the rest. Depth sits on the case-study pages.

## 3. Visual direction

**Chosen: A, Broadsheet.** Three directions were prototyped as a hero plus the RAG case-study section, in light and dark, at phone and desktop widths:

- A, Broadsheet: serif, article layout, figures in a side rail.
- B, Spec sheet: document layout with a section outline and key-value tables.
- C, Index: large grotesque type, with the case-study list in the hero.

A was chosen because it is closest to the brief's taste (editorial, typographic, calm) and reads best for long case studies. The owner accepted it as the recommended default.

What A means for the build:

- Type: Newsreader (variable, with its optical-size axis) for headings and body. Instrument Sans for labels, metadata, and navigation.
- Colour: warm paper and ink, with one red accent. The dark theme is warm near-black with a salmon accent. All text pairs meet AA.
- Layout: a ruled masthead, a hero with the scale figures in a side rail, section labels in a left column on wide screens, and a double rule between major sections.
- Case studies appear on the home page as a numbered contents list, and each page is laid out as an article with metadata in the margin.

The prototype is throwaway. It lives on the branch `prototype/design-directions`, out of `main`.

Constraints that hold for any direction: no gradient hero, glowing cards, typing animation, or skill bars (R5.4); AA contrast in both themes (R6.1); transitions of 200 ms or less, removed under `prefers-reduced-motion` (R5.3).

## 4. Content model

### Case studies: `src/content/work/*.md`

Frontmatter, validated by a Zod schema in `src/content.config.ts`:

| Field | Type | Use |
|---|---|---|
| `title` | string | Page title and index row |
| `summary` | string, 160 characters or fewer | Index row, meta description |
| `order` | integer | Position in the index |
| `employer` | string | Attribution |
| `role` | string | Job title as on the resume |
| `period` | string, optional | Role dates as on the resume. Omitted for the Charter case studies, because the resume dates the role and not the individual projects |
| `stack` | string[] | Listed on the page |
| `figures` | `{ value, label }[]`, up to 3 | Outcome figures from the resume |
| `diagram` | `"rag" \| "spec-harness" \| "evolve"`, optional | Which diagram component to render |

The body is Markdown with three `h2` headings: Problem, Approach, Outcome. The page template reads the rendered headings and throws if one is missing, which fails the build (R2.2).

Adding a case study means adding one Markdown file. The index and the route pick it up from the collection.

### Everything else: `src/data/profile.ts`

Typed constants for the hero copy, About, skill groups, experience, education, and certification. These change rarely and do not need a collection.

## 5. Configuration and portability

`site.config.ts` is the only place that knows where the site lives:

| Value | Source | Default |
|---|---|---|
| Site URL | `SITE_URL` | `http://localhost:4321` |
| Base path | `BASE_PATH` | `/` |
| Repository URL | `REPO_URL` | none; the spec and workflow links render only when it is set |
| Credly URL | constant in the file, or `CREDLY_URL` | none; the certification renders as text until it is set |
| Resume PDF | `public/resume.pdf` | none; the download link renders only when the file exists |
| Email, LinkedIn | constants in the file | from the resume |

`astro.config.ts` passes the site URL and base path to Astro. Every internal link goes through one `href()` helper that prefixes the base path.

In GitHub Actions, the workflow sets `SITE_URL` and `BASE_PATH` from the outputs of `actions/configure-pages`, and `REPO_URL` from the repository context. So the GitHub username is not written anywhere in the source, and a custom domain needs no code change. Moving to Azure Static Web Apps or Cloudflare means setting the same variables and swapping the deploy job (R9).

## 6. Components

- `Base.astro`: document shell, head tags, skip link, header, footer.
- `Seo.astro`: title, description, canonical, Open Graph tags, and JSON-LD `Person` on the home page.
- `ThemeToggle.astro`: a button. A small inline script in the head sets `data-theme` before first paint from the stored choice or the system preference, so there is no flash.
- `CaseStudyIndex.astro`: the five rows on the home page.
- `diagrams/SpecHarness.astro`, `diagrams/Evolve.astro`: static inline SVG, each with a title, a description, and a text equivalent after it.
- `islands/RagStepper.tsx`: the React island.

### RagStepper

- Six stages: ingest, chunk, retrieve, rerank, cited answer, evaluation gate. Each has a name, the point at which it runs (on merge, on each query, or in CI), and one sentence on why it exists. The data sits in a typed module that the component and the page both import.
- The diagram is one inline SVG. Positions are percentages and sizes are pixels, so it reflows from 360 pixels wide without shrinking the text. Stage labels inside the SVG are hidden on narrow screens, where the panel below names the current stage.
- The six SVG nodes are the controls. Each has `role="button"`, a label, a tab stop, and Enter and Space handling. The current one carries `aria-current="step"`. Previous and Next buttons sit under the panel.
- The panel shows the current stage's name and sentence and is a polite live region. It reserves its height, so stepping does not move the page.
- Astro renders the component to HTML at build time with stage 1 selected. A `noscript` block after it lists all six stages and sentences, so the content reads without JavaScript (R2.5) and nothing shifts when JavaScript is on.
- Hydration uses `client:visible`, so the script loads only when the diagram scrolls into view.

## 7. SEO

- A unique title and description per page, from the collection entry or the page.
- A canonical URL built from the site URL and base path.
- One Open Graph image, 1200 × 630, rendered once from an HTML template by a script and committed to `public/`.
- `sitemap-index.xml` from the integration, and a `robots.txt` that points to it.

## 8. CI and deployment

One workflow, `.github/workflows/deploy.yml`, with two jobs.

**`verify`** runs on pull requests and on pushes to `main`:

| Step | Gate | Fails when |
|---|---|---|
| 1 | Type check, `astro check` | Any type error |
| 2 | Build | Schema violation, missing case-study section, any build error |
| 3 | Content guard | Built HTML contains "TODO", a phone-number pattern, or a `tel:` link; the resume PDF contains a phone-number pattern; or a launch item is missing (the resume PDF, the Credly link) |
| 4 | Playwright smoke test with axe | A page fails to load, a required element is missing, a request leaves the origin, or axe reports a violation |
| 5 | Link check | Any broken internal link or anchor. External links are checked too, except LinkedIn, which rejects automated requests |
| 6 | Lighthouse CI, mobile emulation | Any of the four categories scores below 95 on the home page, a case-study page, or `/built/` |
| 7 | Portability build | A build under a non-root base path fails the link check |

**`deploy`** runs only on pushes to `main`, needs `verify`, and publishes the build artifact with `actions/deploy-pages`. It is the only job with `pages: write` and `id-token: write`. `verify` has `contents: read` only.

Steps 3 and 7, and the axe scan in step 4, go beyond the five gates in the brief. The owner kept all three.

The content guard fails closed on the two launch items, so the first deploy waits until the resume PDF and the Credly URL are in place. `node scripts/content-guard.mjs --allow-incomplete` reports them as warnings instead, for local work.

## 9. Requirement coverage

| Requirement | Checked by |
|---|---|
| R1 first-minute read | Smoke test at 360 × 640; content guard |
| R2 case studies | Build; smoke test |
| R3 supporting sections | Smoke test |
| R4 content integrity | Content guard; owner review |
| R5 design | Smoke test for themes, reduced motion, and overflow at 360; owner review |
| R6 accessibility | axe; Lighthouse; manual keyboard pass |
| R7 SEO | Smoke test; Lighthouse |
| R8 performance and privacy | Smoke test; Lighthouse |
| R9 portability | Portability build |
| R10 gates | The workflow itself |
| R11 process page | Smoke test; link check |

## 10. Decisions and open points

Decided:

1. Specs live in `.kiro/specs/portfolio-site/`, where Kiro reads them.
2. The lockfile omits registry URLs (`omit-lockfile-registry-resolved`), so it installs from whichever npm registry the machine or runner is configured to use.
3. `/built/` links to the spec files and the workflow in the repository, so a visitor sees the real files and their history.
4. TODO markers stay in source and in `content-outline.md`. They never render (R4.2).

Settled by the owner on 2026-12-17 ("go with your defaults"):

5. Visual direction: A.
6. The three gates beyond the brief stay.
7. Hero positioning line: option 1 in `content-outline.md`.
8. The drafted "why" sentences, the AI-SDLC Problem paragraph, and the education line stay as drafted.
9. The site does not say which roles the owner is targeting. That was a question without a default, so the cautious answer applies until the owner says otherwise.

Still open: the Credly URL and a resume PDF without the phone number. Both block the first deploy (section 8).

## 11. Risks

- **Lighthouse performance varies between runs.** The site ships little JavaScript and self-hosts subset fonts. CI takes the median of three runs per page.
- **External sites reject link checkers.** LinkedIn is excluded for that reason. Any other exclusion gets listed in the config with its reason.
- **WCAG 2.2 AA cannot be fully automated.** The manual keyboard pass is a task, and its result is reported.
