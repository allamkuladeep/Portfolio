/**
 * The six stages of the RAG pipeline, in the order a visitor steps through them.
 * What each stage is comes from the resume. The "why" sentences are drafted from it.
 * Imported by the React island and by the page (for the no-JavaScript list), so keep it free of Node APIs.
 */

export interface RagStage {
  id: string;
  name: string;
  /** When the stage runs. Also the group it is drawn under. */
  when: 'On merge' | 'On each query' | 'In CI';
  why: string;
}

export const ragStages: readonly RagStage[] = [
  {
    id: 'ingest',
    name: 'Ingest',
    when: 'On merge',
    why: 'A merge triggers incremental re-indexing in GitLab CI, so the index follows the repositories.',
  },
  {
    id: 'chunk',
    name: 'Chunk',
    when: 'On merge',
    why: 'Markdown specs, GraphQL schemas, and SQL definitions are split along their own structure and tagged with repository and version, so each chunk is a complete unit with a known origin.',
  },
  {
    id: 'retrieve',
    name: 'Retrieve',
    when: 'On each query',
    why: 'Keyword and vector search run together, because exact identifiers and loosely worded questions need different matching.',
  },
  {
    id: 'rerank',
    name: 'Rerank',
    when: 'On each query',
    why: 'A reranker reorders the combined results so the most relevant chunks reach the model first.',
  },
  {
    id: 'cited-answer',
    name: 'Cited answer',
    when: 'On each query',
    why: 'Claude answers from the retrieved chunks and cites them, so the reader can check each claim against its source.',
  },
  {
    id: 'evaluation-gate',
    name: 'Evaluation gate',
    when: 'In CI',
    why: 'A golden dataset scores hit rate, groundedness, and answer relevance. A prompt, chunking, or model change that falls below the hit-rate or groundedness threshold does not ship.',
  },
];
