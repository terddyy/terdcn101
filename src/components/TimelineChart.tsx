"use client";

import type { SimulationFlags, SimulationPoint } from "@/lib/simulationTypes";

type TimelineChartProps = {
  frame: number;
  flags: SimulationFlags;
  points: SimulationPoint[];
};

const WIDTH = 920;
const HEIGHT = 300;
const PADDING = 34;

function buildPath(
  points: SimulationPoint[],
  accessor: (point: SimulationPoint) => number,
  maxPopulation: number,
) {
  return points
    .map((point, index) => {
      const x =
        PADDING +
        (point.generation / Math.max(points.length - 1, 1)) *
          (WIDTH - PADDING * 2);
      const y =
        HEIGHT -
        PADDING -
        (accessor(point) / maxPopulation) * (HEIGHT - PADDING * 2);
      return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

export function TimelineChart({ frame, flags, points }: TimelineChartProps) {
  const maxPopulation = Math.max(...points.map((point) => point.total), 1);
  const currentX =
    PADDING + (frame / Math.max(points.length - 1, 1)) * (WIDTH - PADDING * 2);
  const dominanceX =
    flags.dominanceGeneration === null
      ? null
      : PADDING +
        (flags.dominanceGeneration / Math.max(points.length - 1, 1)) *
          (WIDTH - PADDING * 2);
  const failureX =
    flags.criticalFailureGeneration === null
      ? null
      : PADDING +
        (flags.criticalFailureGeneration / Math.max(points.length - 1, 1)) *
          (WIDTH - PADDING * 2);

  return (
    <section className="rounded-lg border border-[var(--color-line)] bg-[color-mix(in_oklch,var(--color-panel)_88%,transparent)] p-4">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-[length:var(--text-lg)]">
            Population timeline
          </h2>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Euler growth, antibiotic attrition, and mutation transfer.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-[var(--color-muted)]">
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-6 rounded bg-[var(--color-sensitive)]" />
            Sensitive
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-6 rounded bg-[var(--color-resistant)]" />
            Resistant
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-6 rounded bg-[var(--color-hyper)]" />
            Hyper
          </span>
        </div>
      </div>
      <div className="overflow-hidden rounded-md border border-[var(--color-line)] bg-[var(--color-void)]">
        <svg
          aria-label="Population timeline chart"
          className="block h-auto w-full"
          role="img"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        >
          <defs>
            <linearGradient id="timeline-field" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--color-void-2)" />
              <stop offset="100%" stopColor="var(--color-panel)" />
            </linearGradient>
          </defs>
          <rect fill="url(#timeline-field)" height={HEIGHT} width={WIDTH} />
          {Array.from({ length: 5 }).map((_, index) => {
            const y = PADDING + index * ((HEIGHT - PADDING * 2) / 4);
            return (
              <line
                key={y}
                stroke="var(--color-line)"
                strokeDasharray="4 8"
                strokeWidth="1"
                x1={PADDING}
                x2={WIDTH - PADDING}
                y1={y}
                y2={y}
              />
            );
          })}
          {dominanceX !== null && (
            <line
              stroke="var(--color-warning)"
              strokeDasharray="8 8"
              strokeWidth="2"
              x1={dominanceX}
              x2={dominanceX}
              y1={PADDING}
              y2={HEIGHT - PADDING}
            />
          )}
          {failureX !== null && (
            <line
              stroke="var(--color-danger)"
              strokeDasharray="3 7"
              strokeWidth="2"
              x1={failureX}
              x2={failureX}
              y1={PADDING}
              y2={HEIGHT - PADDING}
            />
          )}
          <path
            d={buildPath(points, (point) => point.sensitive, maxPopulation)}
            fill="none"
            stroke="var(--color-sensitive)"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
          />
          <path
            d={buildPath(points, (point) => point.resistant, maxPopulation)}
            fill="none"
            stroke="var(--color-resistant)"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
          />
          <path
            d={buildPath(points, (point) => point.hyper, maxPopulation)}
            fill="none"
            stroke="var(--color-hyper)"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
          />
          <line
            stroke="var(--color-text)"
            strokeWidth="2"
            x1={currentX}
            x2={currentX}
            y1={PADDING - 8}
            y2={HEIGHT - PADDING + 8}
          />
          <circle
            cx={currentX}
            cy={PADDING - 8}
            fill="var(--color-text)"
            r="4"
          />
        </svg>
      </div>
    </section>
  );
}
