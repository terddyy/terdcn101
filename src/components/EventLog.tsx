"use client";

import type {
  MutationEvent,
  SimulationFlags,
  SimulationPoint,
} from "@/lib/simulationTypes";

type EventLogProps = {
  current: SimulationPoint;
  events: MutationEvent[];
  flags: SimulationFlags;
};

export function EventLog({ current, events, flags }: EventLogProps) {
  const visibleEvents = events
    .filter((event) => event.generation <= current.generation)
    .slice(-7)
    .reverse();

  return (
    <section className="rounded-lg border border-[var(--color-line)] bg-[color-mix(in_oklch,var(--color-panel)_88%,transparent)] p-4">
      <h2 className="font-[family-name:var(--font-display)] text-[length:var(--text-lg)]">
        Event descriptors
      </h2>
      <div className="mt-4 grid gap-2 text-sm">
        <div className="flex justify-between gap-4 rounded-md border border-[var(--color-line)] bg-[var(--color-void-2)] px-3 py-2">
          <span className="text-[var(--color-muted)]">Generation of dominance</span>
          <span className="font-mono">
            {flags.dominanceGeneration === null
              ? "pending"
              : `Gen ${flags.dominanceGeneration}`}
          </span>
        </div>
        <div className="flex justify-between gap-4 rounded-md border border-[var(--color-line)] bg-[var(--color-void-2)] px-3 py-2">
          <span className="text-[var(--color-muted)]">Critical failure</span>
          <span className="font-mono">
            {flags.criticalFailureGeneration === null
              ? "pending"
              : `Gen ${flags.criticalFailureGeneration}`}
          </span>
        </div>
      </div>
      <div className="mt-5 min-h-48 rounded-md border border-[var(--color-line)] bg-[var(--color-void)] p-3">
        <p className="mb-3 text-xs uppercase tracking-[0.14em] text-[var(--color-subtle)]">
          Mutation log
        </p>
        {visibleEvents.length === 0 ? (
          <p className="text-sm text-[var(--color-muted)]">
            No mutation threshold crossings in the visible frame.
          </p>
        ) : (
          <ol className="grid gap-2">
            {visibleEvents.map((event, index) => (
              <li
                className="flex items-center justify-between gap-3 rounded-sm bg-[var(--color-void-2)] px-3 py-2 text-sm"
                key={`${event.generation}-${event.type}-${index}`}
              >
                <span className="text-[var(--color-muted)]">
                  Gen {event.generation} · {event.type}
                </span>
                <span className="font-mono text-[var(--color-text)]">
                  {event.count.toLocaleString("en-US")}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
