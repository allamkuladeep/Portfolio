# Tasks: portfolio site

Implements: `design.md`. Each task names the requirements it serves.

Tasks 1 to 3 come before any site code. Task 3 is a stop: nothing after it starts until the owner has reviewed the specs and chosen a visual direction.

- [x] 1. Write the specs
  - Read the resume. Write `requirements.md`, `design.md`, this file, and `content-outline.md`.
  - _Requirements: R4.1, R4.2, R11.1_

- [x] 2. Prototype three visual directions
  - One throwaway HTML file: a hero and the RAG case-study section in each direction, light and dark, checked at phone and desktop widths.
  - _Requirements: R5.1_

- [x] 3. Owner review (stop)
  - The owner reviews the specs and the content outline, picks a direction, and settles the open points in `design.md` section 10.
  - Record the choice in `design.md` section 3. Move the prototype to the branch `prototype/design-directions`.
  - Done 2026-12-17: direction A, and the defaults listed in `design.md` section 10.
  - Revised 2026-12-17: the owner saw the first build of the home page and asked for a calmer, better organised layout. Design revision 2 is recorded in `design.md` section 3 and the copy changes in `content-outline.md`, both before the code changed. Tasks 5, 7, 8, and 10 build to the revision.
  - _Requirements: R5.1_

- [x] 4. Scaffold the project
  - Astro with strict TypeScript, the React integration, and the sitemap integration.
  - `site.config.ts`, `astro.config.ts`, and the `href()` helper.
  - _Requirements: R8.1, R9.1_

- [x] 5. Build the design system
  - Tokens for both themes, self-hosted fonts, base layout, header, footer, skip link, theme toggle, reduced-motion rules.
  - _Requirements: R5.2 to R5.5, R6.1 to R6.4, R8.2_

- [x] 6. Add the content
  - The collection schema and the five case-study entries, in order.
  - `src/data/profile.ts`: hero, About, skills, experience, education, certification.
  - _Requirements: R2.1, R2.2, R2.6, R3, R4_

- [x] 7. Build the home page
  - Hero, scale strip, case-study index, About, Skills, Experience, Certification and education, Contact.
  - _Requirements: R1, R2.1, R3_

- [x] 8. Build the case-study pages
  - The route, the missing-section build check, and the static SVG diagrams for the AI-SDLC harness and Evolve.
  - _Requirements: R2.2, R2.3, R6.5_

- [x] 9. Build the RAG stepper
  - The React island, its stage data, keyboard and touch operation, and the no-JavaScript rendering.
  - _Requirements: R2.4, R2.5_

- [x] 10. Build the "How this site was built" page
  - _Requirements: R11_

- [x] 11. Add SEO
  - Head tags, JSON-LD, the Open Graph image, sitemap, `robots.txt`.
  - _Requirements: R7_

- [x] 12. Add the gates
  - The type check, content guard, Playwright smoke test with axe, link check, Lighthouse CI config, and portability build, each as an npm script.
  - _Requirements: R10.1, R10.2, and the "Verified by" line of every requirement_

- [x] 13. Write the CI workflow
  - The `verify` and `deploy` jobs with least-privilege permissions.
  - _Requirements: R10_

- [x] 14. Verify locally
  - Run every gate. Check each page at 360 and 1280 pixels wide, in both themes, and with reduced motion. Do the manual keyboard pass.
  - _Requirements: R5.5, R6.2_

- [x] 15. Hand off (stop before pushing)
  - Summarize what was built, the manual deployment steps, the open TODOs, and anything that could not be verified.
  - _Requirements: R10.4_
- [x] 16. First-deploy wizard
  - `scripts/first-deploy.sh` walks the owner through the manual steps on his own machine: the two launch items, the gates, the GitHub repository, the Pages source, and the push. Added at the owner's request after the hand-off.
  - _Requirements: R10.4_
