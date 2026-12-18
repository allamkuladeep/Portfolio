# Content outline

Status: approved by the owner on 2026-12-17, with positioning line 1 and the drafted wording. The open items at the end still stand.

Revised 2026-12-17 for design revision 2 (`design.md`, section 3). The hero lede, the scale labels, About, and the experience lines are shorter, so that each figure appears on the home page once outside the case-study summaries. Certification and education share one section, and the colophon is a line in the footer. No fact changed.

Every fact below comes from the resume. Wording I drafted beyond the resume is marked **Confirm**. Gaps the resume leaves are marked **TODO** and collected at the end.

## Hero

**Name:** Kuladeep Allam

**Positioning line.** The resume title is "Senior / Lead Full-Stack, Cloud-Native & AI-SDLC Architect". Three shorter options:

1. *Recommended.* Senior full-stack and cloud engineer. I lead my team's AI-native delivery: specs before code, evaluation gates before deploy.
2. I build .NET, React, and cloud platforms, and I lead my team's AI-native delivery.
3. Full-stack and cloud engineer. I treat AI work like any other engineering: specified, reviewed, and gated in CI.

Option 1 says the role first, for the recruiter, and then the thing that sets the site apart.

**Supporting line:** 8+ years building distributed systems in .NET and React/TypeScript on Azure and Google Cloud.

The sentence about being technical owner at Charter Communications, and the location (St. Louis, MO), are in About.

**Scale strip**, directly under the hero:

| Figure | Label | Source line | Resume source |
|---|---|---|---|
| 100K+ | weekly tasks routed | Evolve platform, Charter | Charter, role summary and first bullet |
| 10M+ | connected devices | UK smart metering, Accenture | Accenture, role summary |
| 1M+ | daily sensor readings per 50,000 sq ft | Facilisight Manager, 75F | 75F, second bullet |

**Links:** case studies, email, LinkedIn, resume (PDF).

## Case studies

On the home page each case study is one row: its number, its title, and its summary. The outcome figures appear on the case-study page, not in the row.

### 1. Enterprise RAG platform

Charter Communications. Stack: Python, FastAPI, Claude, GKE, Helm, GitLab CI.

- **Summary:** One cited query in place of manual dependency tracing across five repositories.
- **Problem:** Questions about task-source configuration, validation, and routing were answered by tracing dependencies by hand across five repositories.
- **Approach:**
  - I architected a containerized FastAPI and Claude RAG service and deployed it on GKE with Helm.
  - The ingestion pipeline is structure-aware. It chunks Markdown specs, GraphQL schemas, and SQL definitions, and tags each chunk with repository and version metadata.
  - Retrieval combines keyword and vector search, then reranks.
  - A merge in GitLab CI triggers incremental re-indexing.
  - An evaluation harness runs against a curated golden dataset and measures retrieval hit rate, groundedness, and answer relevance.
- **Outcome:**
  - A single cited query replaces the manual trace across five repositories.
  - Prompt, chunking, and model updates are gated in GitLab CI on hit-rate and groundedness thresholds, which blocks quality regressions before deployment.
- **Diagram:** interactive pipeline with six stages. The resume states what each stage is. The "why" sentences are my drafts. **Confirm** each one.

| Stage | Why it exists |
|---|---|
| Ingest | A merge triggers incremental re-indexing in GitLab CI, so the index follows the repositories. |
| Chunk | Markdown specs, GraphQL schemas, and SQL definitions are split along their own structure and tagged with repository and version, so each chunk is a complete unit with a known origin. |
| Retrieve | Keyword and vector search run together, because exact identifiers and loosely worded questions need different matching. |
| Rerank | A reranker reorders the combined results so the most relevant chunks reach the model first. |
| Cited answer | Claude answers from the retrieved chunks and cites them, so the reader can check each claim against its source. |
| Evaluation gate | A golden dataset scores hit rate, groundedness, and answer relevance. A prompt, chunking, or model change that falls below the hit-rate or groundedness threshold does not ship. |

- **TODO:** The resume gives no measured results for this platform (scores, thresholds, corpus size, usage). The page states none.

### 2. Spec-driven AI-SDLC harness

Charter Communications. Stack: Kiro, custom code-review agent hooks.

- **Summary:** Reviewed specs before code generation, and review-agent hooks, cut code-review cycle time by about 30% across five repositories.
- **Problem:** **TODO / Confirm.** The resume states the workflow and its result, but not the situation before it. Draft, inferred: "My team delivers across five repositories. I wanted AI-generated code to start from reviewed intent and to reach human review already meeting our coding standards."
- **Approach:**
  - I established the team's Kiro spec-driven workflow. Requirements, design, and task specs are reviewed before any code is generated.
  - Custom code-review agent hooks enforce the coding standards.
- **Outcome:** Code-review cycle time fell by about 30% across the team's five repositories.
- **Diagram:** static pipeline. Requirements, design, and tasks, each reviewed, then code generation, then review-agent hooks, then code review.

### 3. Evolve platform re-architecture

Charter Communications. Stack: .NET 10, REST, GraphQL, React, TypeScript, dnd-kit, SQL Server, GitLab CI, xUnit, FsCheck, Vitest, Playwright.

- **Summary:** A .NET 10 REST/GraphQL API and React admin UI that replaced a ~2-week manual process with same-day self-service for 100K+ weekly tasks.
- **Problem:** Evolve governs how 100K+ weekly tasks are sourced, validated, and routed. Changing its configuration went through a manual bottleneck of about two weeks, and workflow layouts were hand-coded screens that took days.
- **Approach:**
  - As technical owner, I re-architected the task management system's configuration platform into a .NET 10 REST/GraphQL API and a React/TypeScript admin UI.
  - I designed a unified Data Element domain model and service contract across SQL Server, the .NET APIs, and React, which standardized validation across 50+ task sources and processes.
  - I built a live-preview, drag-and-drop Task Source Form Builder with React and dnd-kit on that canonical schema.
  - I added claim-based, app-scope authorization across the REST and GraphQL workflow APIs, rolled out in phases: publish first, then enforce.
  - I owned delivery across five repositories (API, SQL, UI, shared component library, Security DB), repaired the shared library's GitLab CI publish pipeline, and enforced regression gates with property-based and integration tests.
- **Outcome:**
  - Routing changes went from about two weeks to same-day self-service.
  - Workflow layout build time went from days to under one hour.
  - Least-privilege access was enforced with zero client breakages.
- **Diagram:** static architecture. React/TypeScript admin UI with the form builder, the .NET 10 REST/GraphQL API with claim-based app-scope authorization, and SQL Server, with the Data Element model spanning all three.

### 4. Smart metering at Accenture

Accenture, Application Developer, June 2021 to March 2023. Stack: C#, Azure Functions, Azure Service Bus, Angular, MongoDB, Azure Blob Storage, Application Insights.

- **Summary:** Event-driven microservices for a UK smart-metering program with 10M+ connected devices.
- **Problem:** A national smart-metering program needed telemetry from 10M+ devices ingested and processed, protected in transit, and kept compatible across several engineering teams.
- **Approach:**
  - I built event-driven C# microservices on Azure Functions and Azure Service Bus to ingest and process meter telemetry.
  - I implemented end-to-end payload encryption between producing and consuming services.
  - I aligned REST and asynchronous message schemas across teams to keep integration backward compatible.
  - I delivered Angular features backed by MongoDB and Azure Blob Storage, from API contract to UI deployment.
  - I configured Application Insights distributed telemetry and automated alerting.
- **Outcome:** Telemetry processing across 10M+ devices, and mean incident response time reduced by 30%.
- The resume does not name the client, so the page does not.

### 5. Facilisight Manager at 75F

75F APAC, Software Engineer, June 2018 to June 2021, Bengaluru. Stack: Angular, InfluxDB, Azure Cosmos DB.

- **Summary:** A smart-building product that automated HVAC preconditioning and cut HVAC energy use by about 35%.
- **Problem:** Facility managers on a commercial smart-building IoT platform needed to resolve comfort and energy anomalies without reading raw sensor logs.
- **Approach:**
  - I developed Facilisight Manager to automate HVAC preconditioning workflows across client facilities.
  - I built real-time Angular dashboards that process 1M+ daily sensor readings per 50,000 sq ft at 60-second refresh intervals.
  - I put high-frequency sensor streams in InfluxDB and device and facility hierarchies in Azure Cosmos DB.
  - I built backend APIs for live device, zone, and schedule data, with automated alerting and facility-level reporting.
  - I grew into end-to-end ownership of releases, production reliability, and customer-reported incidents.
- **Outcome:** About 35% lower HVAC energy consumption, and responsive dashboard queries at 60-second resolution.

## About

From the resume summary. Three sentences, with no figure that the scale strip already gives:

> I'm a senior full-stack and cloud engineer in St. Louis, with 8+ years across .NET, React/TypeScript, Azure, and Google Cloud. At Charter Communications I'm the technical owner of an enterprise platform rebuild. I also lead how my team works with AI: reviewed specs before code generation, code-review agent hooks, and a RAG platform whose prompt, chunking, and model changes are gated in CI on evaluation scores.

**TODO:** The resume has nothing personal (what you want next, how you like to work). The brief says you are targeting senior, lead, and architect roles. **Confirm** whether the site should say that in public.

## Skills

Six groups, as on the resume. One row per group: the group name, then its items as one comma-separated line. No ratings.

- **AI-SDLC and agentic engineering:** Spec-driven development (Kiro), custom code-review agent hooks, automated CI/CD evaluation gates (golden-set hit rate, groundedness, answer relevance), Claude (Anthropic) LLMs, hybrid vector/keyword RAG pipelines, reranking, structure-aware chunking, prompt engineering
- **Languages and frameworks:** C#, .NET 10, ASP.NET Core, Python, FastAPI, TypeScript, JavaScript, SQL, React, Angular, dnd-kit
- **Distributed architecture and APIs:** Event-driven microservices, REST, GraphQL, canonical domain modeling, claim-based / app-scope authorization, end-to-end payload encryption
- **Cloud, containers, and DevOps:** Microsoft Azure (Functions, Service Bus, Blob Storage, Application Insights), Google Cloud Platform (GKE), Kubernetes, Helm, Docker, GitLab CI/CD
- **Data and observability:** SQL Server, Azure Cosmos DB, MongoDB, InfluxDB, Application Insights, distributed alerting
- **Quality and automated testing:** xUnit, FsCheck (property-based testing), Vitest, Playwright

## Experience timeline

One short line per role, with no numbers. The numbers are in the scale strip and the case studies.

| Dates | Role | One line |
|---|---|---|
| May 2023 to present | Senior Software Engineer (Contract), Charter Communications (Spectrum), St. Louis, MO | Technical owner of the Evolve platform rebuild. I also lead the team's AI-SDLC and RAG platform engineering. |
| June 2021 to March 2023 | Application Developer, Accenture | Event-driven microservices for a UK smart-metering program. |
| June 2018 to June 2021 | Software Engineer, 75F APAC, Bengaluru, India | Facilisight Manager, on a commercial smart-building IoT platform. |

## Certification and education

One section with two rows.

- **Certification:** Claude Certified Architect – Foundations, Anthropic. Linked to Credly. **TODO:** the Credly URL.
- **Education:** Bachelor of Technology, Computer Science, REVA University, Bengaluru, 2014 to 2018. The brief's section list does not mention education. The owner kept it.

## Contact

- Email: allamkuladeep@gmail.com, shown as the address itself and linked.
- LinkedIn: linkedin.com/in/allamkuladeep
- Resume (PDF). **TODO:** a version of the PDF without the phone number.

## Footer

One line that carries the colophon: "Built from specs. Deploys only after seven gates pass." It links to "How this site was built". The count comes from the gate list, so it changes if a gate is added. Then the contact links and the copyright line.

## How this site was built

- What the brief asked for, in two sentences.
- The process: specs, then three design directions and a choice, then code, then gates.
- Links: `requirements.md`, `design.md`, `tasks.md`, the CI workflow file, and the workflow's run history.
- The gates and their thresholds, as a table.
- Who did what: I wrote the brief, reviewed the specs, and chose the design. Kiro, an AI agent, drafted the specs and wrote the code.

## Open items

Needed before launch:

1. **Credly URL.** The brief has the placeholder `[CREDLY_URL]`.
2. **Resume PDF without the phone number.** The resume as supplied prints it in the header.
3. **GitHub username.** The brief has the placeholder `[GITHUB_USERNAME]`. CI works it out on its own. It is needed only to name the repository.

To confirm:

4. The positioning line.
5. The six "why" sentences in the RAG diagram.
6. The Problem statement for the AI-SDLC harness.
7. Whether to say in public that you are targeting senior, lead, and architect roles.
8. Whether to keep the education line.

Absent from the resume, so left out:

9. Measured results for the RAG platform.
10. Dates for individual projects within the Charter role.
11. A photo. The designs do not use one.
12. A certification date or credential ID.
