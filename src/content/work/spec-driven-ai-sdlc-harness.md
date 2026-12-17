---
title: Spec-driven AI-SDLC harness
summary: Reviewed specs before code generation, plus review-agent hooks, cut code-review cycle time by about 30% across five repositories.
order: 2
employer: Charter Communications
role: Senior Software Engineer (Contract)
stack: [Kiro, custom code-review agent hooks]
figures:
  - value: ~30%
    label: shorter code-review cycles across five repositories
  - value: 3 specs
    label: requirements, design, and tasks, reviewed before any code is generated
diagram: spec-harness
# TODO(owner): the resume states the workflow and its result, not the situation
# before it. The Problem paragraph below is inferred. Confirm or replace it.
---

## Problem

My team delivers across five repositories. I wanted AI-generated code to start from reviewed intent and to reach human review already meeting our coding standards.

## Approach

I established the team’s spec-driven development workflow in Kiro. Requirements, design, and task specs are reviewed before any code is generated.

Custom code-review agent hooks then enforce our coding standards.

## Outcome

Code-review cycle time fell by about 30% across the team’s five repositories.
