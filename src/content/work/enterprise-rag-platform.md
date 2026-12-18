---
title: Enterprise RAG platform
summary: One cited query in place of manual dependency tracing across five repositories.
order: 1
employer: Charter Communications
role: Senior Software Engineer (Contract)
stack: [Python, FastAPI, Claude, GKE, Helm, GitLab CI]
# TODO(owner): the resume gives no measured results for this platform (scores,
# thresholds, corpus size, usage), so the figures below are not numeric results.
figures:
  - value: 5 repositories
    label: answered from a single cited query
  - value: Gated in CI
    label: on hit-rate and groundedness thresholds, for prompt, chunking, and model changes
diagram: rag
---

## Problem

Questions about task-source configuration, validation, and routing were answered by tracing dependencies by hand across five repositories.

## Approach

I architected a containerized FastAPI and Claude service and deployed it on GKE with Helm.

Its ingestion pipeline is structure-aware. It chunks Markdown specs, GraphQL schemas, and SQL definitions, and tags each chunk with repository and version metadata.

Retrieval combines keyword and vector search, then reranks. A merge in GitLab CI triggers incremental re-indexing.

An evaluation harness runs against a curated golden dataset and measures retrieval hit rate, groundedness, and answer relevance.

## Outcome

One query now returns a cited answer where there used to be a manual trace across five repositories.

Prompt, chunking, and model changes are gated in GitLab CI on hit-rate and groundedness thresholds, so a quality regression is blocked before deployment.
