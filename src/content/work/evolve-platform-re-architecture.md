---
title: Evolve platform re-architecture
summary: A .NET 10 REST/GraphQL API and React admin UI that replaced a ~2-week manual process with same-day self-service for 100K+ weekly tasks.
order: 3
employer: Charter Communications
role: Senior Software Engineer (Contract)
stack: [.NET 10, REST, GraphQL, React, TypeScript, dnd-kit, SQL Server, GitLab CI, xUnit, FsCheck, Vitest, Playwright]
figures:
  - value: 100K+
    label: weekly tasks, with routing changes down from about two weeks to the same day
  - value: Under 1 hour
    label: to build a workflow layout, down from days
  - value: 50+
    label: task sources and processes on one validation model
diagram: evolve
---

## Problem

Evolve is the platform that governs how 100K+ weekly tasks are sourced, validated, and routed. Changing its configuration went through a manual bottleneck of about two weeks, and workflow layouts were hand-coded screens that took days to build.

## Approach

As technical owner, I re-architected the task management system’s configuration platform into a .NET 10 REST/GraphQL API and a React/TypeScript admin UI.

I designed a unified Data Element domain model and service contract across SQL Server, the .NET APIs, and React. It standardized validation across 50+ task sources and processes.

On that canonical schema I built the Task Source Form Builder with React and dnd-kit: drag and drop, with a live preview.

I added claim-based, app-scope authorization across the REST and GraphQL workflow APIs, and rolled it out in phases: publish first, then enforce.

I owned delivery across five repositories (API, SQL, UI, shared component library, Security DB). That included repairing the shared library’s GitLab CI publish pipeline and enforcing regression gates with property-based and integration tests.

## Outcome

Routing changes went from about two weeks to same-day self-service.

Workflow layout build time went from days to under one hour.

Least-privilege access is enforced, and the rollout broke zero clients.
