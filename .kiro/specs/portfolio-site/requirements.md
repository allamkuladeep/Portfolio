# Requirements: portfolio site

Status: approved by the owner on 2026-12-17
Owner: Kuladeep Allam
Drafted: 2026-12-17

## Introduction

A personal portfolio site for Kuladeep Allam, a senior full-stack and cloud engineer who also leads AI-native delivery for his team.

The site has two jobs. It tells a recruiter what he does in under a minute. It shows an interviewing engineer how he works, by being built the same way he builds at work: specs before code, and deployment gated in CI on real checks.

The resume is the only source of facts. Where the resume is silent, the site says nothing and the gap is logged in `content-outline.md`.

## Readers

- **Recruiter or hiring manager.** Arrives from LinkedIn or a resume link, often on a phone, and stays under a minute. Needs to learn what he does, see evidence of scale, and find how to contact him.
- **Interviewing engineer.** Reads closely. Needs the problem, approach, and outcome of real work, one click down from the home page.

## Requirements

Each requirement ends with how it is verified. "Owner review" means a human check, because no automated gate can prove it.

### R1. A recruiter understands the site in under a minute

**User story:** As a recruiter on a phone, I want to see who this is, what scale he has worked at, and how to reach him, so that I can decide quickly whether to get in touch.

1. THE home page SHALL show the name, a positioning line of 25 words or fewer, and a link to contact within the first screen at 360 × 640 CSS pixels.
2. THE home page SHALL present evidence of scale from the resume in the hero or directly after it: 100K+ weekly tasks, 10M+ connected devices, and 1M+ daily sensor readings.
3. EVERY page SHALL offer the email and LinkedIn links in its header or footer.
4. THE site SHALL offer the resume as a PDF download.
5. THE site SHALL NOT publish a phone number, in any page or in the downloadable PDF.

Verified by: Playwright smoke test at 360 × 640 (1 to 4), content guard on the built pages and on the text of the PDF (4, 5).

### R2. Case studies lead

**User story:** As an interviewing engineer, I want each piece of work explained as problem, approach, and outcome, so that I can judge the engineering and not only the job titles.

1. THE home page SHALL list five case studies before the experience timeline, in this order: Enterprise RAG platform, Spec-driven AI-SDLC harness, Evolve platform re-architecture, Smart metering at Accenture, Facilisight Manager at 75F.
2. EACH case study SHALL have its own page with Problem, Approach, and Outcome sections. IF a section is missing, THEN the build SHALL fail.
3. THE first three case studies SHALL each include an architecture or pipeline diagram drawn as SVG, with a text alternative.
4. THE RAG platform diagram SHALL let a visitor step through six stages (ingest, chunk, retrieve, rerank, cited answer, evaluation gate) and SHALL show one sentence on why each stage exists.
5. THE stepper SHALL work by keyboard and by touch. All six stages and their sentences SHALL be readable with JavaScript disabled.
6. Case studies SHALL be entries in a typed content collection. WHEN an entry file is added, THE site SHALL list and render it with no component change. IF an entry violates the schema, THEN the build SHALL fail.

Verified by: build (2, 6), Playwright smoke test (1, 3, 4, 5).

### R3. Supporting sections

1. THE home page SHALL include a short About, the skills in the six groups used on the resume, an experience timeline of the three roles, the certification, and Contact.
2. THE certification SHALL link to its Credly page. The URL comes from configuration.
3. Skills SHALL be plain grouped lists. THE site SHALL NOT show ratings, bars, or percentages for skills.
4. Contact SHALL be email and LinkedIn only.

Verified by: Playwright smoke test, owner review.

### R4. Content integrity

1. EVERY factual statement SHALL be traceable to the resume. THE site SHALL NOT contain invented metrics, project details, testimonials, or client names.
2. WHERE the resume lacks content that a section needs, THE source SHALL carry a marked TODO, the gap SHALL be listed in `content-outline.md`, and nothing SHALL render in its place. Built pages SHALL NOT contain the text "TODO".
3. Work done for Charter Communications and Accenture SHALL be described at the level of detail already on the resume. THE site SHALL NOT include screenshots, code, hostnames, or internal names beyond those the resume states.
4. Copy SHALL be plain first person and SHALL describe things at their actual size.

Verified by: content guard (2), owner review (1, 3, 4).

### R5. Design

1. THE site SHALL follow the visual direction the owner selects from the prototypes. Chosen: direction A, Broadsheet.
2. THE site SHALL have light and dark themes. It SHALL default to the system preference and SHALL remember a manual choice on the device.
3. Motion SHALL be limited to short state transitions. WHILE the visitor's system requests reduced motion, THE site SHALL NOT animate.
4. THE site SHALL NOT use a gradient hero, glowing cards, a typing animation, or skill progress bars.
5. THE site SHALL be usable from 360 CSS pixels wide with no horizontal scrolling.

Verified by: Playwright smoke test (2, 3, 5), owner review (1, 4).

### R6. Accessibility: WCAG 2.2 AA

1. Text SHALL meet a contrast ratio of 4.5:1 (3:1 for large text and interface components) in both themes.
2. ALL functionality SHALL work by keyboard, with a visible focus indicator and a skip link.
3. EACH page SHALL have landmarks, one `h1`, and headings in order.
4. Pointer targets SHALL be at least 24 × 24 CSS pixels.
5. Diagrams SHALL have text alternatives.

Verified by: axe scan of every page in both themes, Lighthouse accessibility score, and a manual keyboard pass before launch. Automated checks cover only part of WCAG, so the manual pass is required.

### R7. SEO

1. EACH page SHALL have a unique title, a meta description, and a canonical URL.
2. EACH page SHALL carry Open Graph tags with a 1200 × 630 image.
3. THE home page SHALL include JSON-LD `Person` data.
4. THE site SHALL publish `sitemap-index.xml` and `robots.txt`.

Verified by: Playwright smoke test, Lighthouse SEO score.

### R8. Performance, privacy, and security

1. Pages SHALL be static HTML. JavaScript SHALL ship only for interactive islands.
2. THE site SHALL NOT load third-party scripts, trackers, analytics, or font CDNs. Fonts SHALL be self-hosted.
3. THE repository SHALL contain no secrets. The site needs none.
4. THE site SHALL NOT include a live LLM chat, because a static host has no safe place for an API key.

Verified by: Playwright smoke test (no request leaves the site's origin), Lighthouse performance score, owner review.

### R9. Portability

1. THE site URL and base path SHALL come from configuration. No page or component SHALL hard-code them.
2. Moving to another static host SHALL need a configuration change and a different deploy job, and no change to pages or components.

Verified by: a second CI build under a non-root base path, followed by the link check.

### R10. Deployment gates

1. WHEN a commit lands on `main`, CI SHALL run the type check, the build, the Playwright smoke test, the link check, and Lighthouse with mobile emulation.
2. IF any gate fails, or any Lighthouse category (performance, accessibility, best practices, SEO) scores below 95 on any audited page, THEN CI SHALL NOT deploy.
3. Pull requests SHALL run the same gates without deploying.
4. THE build agent SHALL NOT push or publish. The owner makes the first push.

Verified by: the workflow definition and its run history.

### R11. "How this site was built" page

1. THE site SHALL include a page that links to the requirements, design, and task specs and to the CI workflow, and that lists the gates with their thresholds.
2. THE page SHALL state plainly that an AI agent (Kiro) drafted the specs and code, and that the owner reviewed the specs and chose the design before code was written.

Verified by: Playwright smoke test, link check.

## Out of scope for this version

Blog, contact form, analytics, CMS, live LLM chat, custom domain setup.
