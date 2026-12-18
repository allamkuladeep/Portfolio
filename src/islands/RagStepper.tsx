import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ragStages } from '../data/rag-stages';

/**
 * The RAG pipeline as one inline SVG that a visitor can step through.
 *
 * Each stage has a column one sixth of the width, and its node sits at the
 * column's left edge, so the nodes line up with the page grid. Positions are
 * percentages and sizes are pixels: the diagram reflows from 360px wide without
 * shrinking its text. Stage names inside the SVG show on wide screens only; the
 * panel below always names the current stage.
 *
 * The server renders stage 1 as a plain picture. After hydration the six nodes
 * become buttons. A noscript list next to this component carries the full text
 * for visitors without JavaScript.
 */

const COUNT = ragStages.length;
const COLUMN = 100 / COUNT;
const RADIUS = 16;
/** Centre of a node, measured from the left edge of its column. */
const NODE_X = RADIUS + 1;
const NODE_Y = 54;
const NODE_END = NODE_X * 2;
const LAST_QUERY_STAGE = COUNT - 2;

const pct = (value: number): string => `${Number(value.toFixed(4))}%`;

/** Consecutive stages that run at the same time share a bracket. */
const groups = ragStages.reduce<{ label: string; from: number; to: number }[]>((acc, stage, index) => {
  const last = acc[acc.length - 1];
  if (last && last.label === stage.when) last.to = index;
  else acc.push({ label: stage.when, from: index, to: index });
  return acc;
}, []);

export default function RagStepper() {
  const [current, setCurrent] = useState(0);
  const [interactive, setInteractive] = useState(false);
  const nodes = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => setInteractive(true), []);

  const stage = ragStages[current]!;
  const wrap = (index: number): number => (index + COUNT) % COUNT;

  const onNodeKey = (index: number) => (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setCurrent(index);
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const next = wrap(index + (event.key === 'ArrowRight' ? 1 : -1));
      setCurrent(next);
      nodes.current[next]?.focus();
    }
  };

  return (
    <div className="rag">
      <svg
        className="rag-svg"
        role={interactive ? 'group' : 'img'}
        aria-label={
          interactive
            ? 'Pipeline stages'
            : `Pipeline with ${COUNT} stages: ${ragStages.map((s) => s.name).join(', ')}.`
        }
      >
        {/* A bracket runs from the left edge of its first node to the right edge of its last. */}
        {groups.map((group) => {
          const span = pct((group.to - group.from) * COLUMN);
          return (
            <svg key={group.label} x={pct(group.from * COLUMN)} overflow="visible" aria-hidden="true">
              <text className="rag-group-label" x={0} y={12}>
                {group.label}
              </text>
              <line className="rag-bracket" x1={0.5} x2={0.5} y1={21} y2={27} />
              <line className="rag-bracket" x1={0} x2={span} y1={21.5} y2={21.5} />
              <svg x={span} overflow="visible">
                <line className="rag-bracket" x1={0} x2={NODE_END} y1={21.5} y2={21.5} />
                <line className="rag-bracket" x1={NODE_END - 0.5} x2={NODE_END - 0.5} y1={21} y2={27} />
              </svg>
            </svg>
          );
        })}

        {ragStages.map((s, index) => {
          const state = index < current ? 'done' : index === current ? 'current' : 'todo';
          const buttonProps = interactive
            ? {
                role: 'button',
                tabIndex: 0,
                // The name starts with the text that is visible in the node, so voice control can target it.
                'aria-label': `${index + 1} ${s.name}`,
                'aria-current': state === 'current' ? ('step' as const) : undefined,
                onClick: () => setCurrent(index),
                onKeyDown: onNodeKey(index),
              }
            : {};
          return (
            <svg key={s.id} x={pct(index * COLUMN)} overflow="visible">
              {/* Query-time flow is solid. The step into the CI gate is dashed, because it runs on changes, not on queries. */}
              {index < COUNT - 1 && (
                <g aria-hidden="true">
                  <line
                    className={index === LAST_QUERY_STAGE ? 'rag-line rag-line--dashed' : 'rag-line'}
                    x1={NODE_END}
                    x2={pct(COLUMN)}
                    y1={NODE_Y}
                    y2={NODE_Y}
                  />
                  <svg x={pct(COLUMN)} overflow="visible">
                    <path className="rag-line" d="M-7 -4.5 L-1 0 L-7 4.5" transform={`translate(0 ${NODE_Y})`} />
                  </svg>
                </g>
              )}
              <g
                ref={(el) => {
                  nodes.current[index] = el;
                }}
                className="rag-node"
                data-state={state}
                data-stage={s.id}
                {...buttonProps}
              >
                {/* The whole column is the target: the node, and its name where the name shows. */}
                <rect className="rag-hit" x={0} y={NODE_Y - 22} width={pct(COLUMN)} height={44} />
                <rect className="rag-hit rag-hit--name" x={0} y={NODE_Y + 22} width={pct(COLUMN)} height={30} />
                <circle className="rag-ring" cx={NODE_X} cy={NODE_Y} r={20.5} />
                <circle className="rag-dot" cx={NODE_X} cy={NODE_Y} r={RADIUS} />
                <text className="rag-num" x={NODE_X} y={NODE_Y} dy="0.36em" textAnchor="middle">
                  {index + 1}
                </text>
                {/* A real space, so the node's text content reads "1 Ingest" and matches its label. */}{' '}
                <text className="rag-name" x={0} y={NODE_Y + 44}>
                  {s.name}
                </text>
              </g>
            </svg>
          );
        })}
      </svg>

      <div className="rag-panel split" aria-live="polite">
        <p className="label">
          Stage {current + 1} of {COUNT} · {stage.when}
        </p>
        <p className="heading side">{stage.name}</p>
        <p className="main rag-why">{stage.why}</p>
      </div>

      {/* The controls sit outside the live region, so stepping announces the stage and not the buttons. */}
      <div className="rag-controls js-only">
        <button type="button" onClick={() => setCurrent(wrap(current - 1))}>
          <span aria-hidden="true">← </span>Previous<span className="vh"> stage</span>
        </button>
        <button type="button" onClick={() => setCurrent(wrap(current + 1))}>
          Next<span className="vh"> stage</span>
          <span aria-hidden="true"> →</span>
        </button>
      </div>
    </div>
  );
}
