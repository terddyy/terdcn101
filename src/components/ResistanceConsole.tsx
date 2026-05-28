"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CellGrid } from "@/components/CellGrid";
import { ControlPanel } from "@/components/ControlPanel";
import { EventLog } from "@/components/EventLog";
import { MetricStrip } from "@/components/MetricStrip";
import { PlaybackControls } from "@/components/PlaybackControls";
import { TimelineChart } from "@/components/TimelineChart";
import { useResistanceSimulation } from "@/hooks/useResistanceSimulation";
import { formatPopulation, formatPercent } from "@/lib/simulation";

export function ResistanceConsole() {
  const simulation = useResistanceSimulation();
  const shouldReduceMotion = useReducedMotion();
  const status =
    simulation.result.flags.criticalFailureGeneration !== null &&
    simulation.frame >= simulation.result.flags.criticalFailureGeneration
      ? "Antibiotic failure: efficiency below 10%"
      : simulation.result.flags.dominanceGeneration !== null &&
          simulation.frame >= simulation.result.flags.dominanceGeneration
        ? "Resistant strains dominate"
        : "Sensitive strain still leads";

  const finalPoint = simulation.result.points[simulation.result.points.length - 1];

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_18%_12%,color-mix(in_oklch,var(--color-accent)_16%,transparent),transparent_32%),linear-gradient(135deg,var(--color-void),var(--color-void-2)_48%,var(--color-void))] px-4 py-6 text-[var(--color-text)] sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-[1480px] gap-5">
        <header className="grid gap-5 border-b border-[var(--color-line)] pb-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--color-accent)]">
              CN101 stochastic systems model
            </p>
            <h1 className="mt-3 max-w-4xl font-[family-name:var(--font-display)] text-[length:var(--text-display)] font-semibold leading-[0.95] tracking-normal">
              Antibiotic Resistance Console
            </h1>
            <p className="mt-4 max-w-3xl text-[length:var(--text-md)] leading-7 text-[var(--color-muted)]">
              A client-side Euler integration loop models sensitive, resistant,
              and hyper-resistant bacterial populations under logistic crowding
              and antibiotic attrition.
            </p>
          </div>
          <div className="rounded-lg border border-[var(--color-line)] bg-[color-mix(in_oklch,var(--color-panel)_86%,transparent)] p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-[var(--color-subtle)]">
              Current state
            </p>
            <AnimatePresence mode="popLayout">
              <motion.p
                animate={{ opacity: 1, y: 0 }}
                className="mt-2 font-[family-name:var(--font-display)] text-[length:var(--text-lg)]"
                exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -6 }}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 6 }}
                key={status}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {status}
              </motion.p>
            </AnimatePresence>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
              <div>
                <dt className="text-[var(--color-subtle)]">Gen</dt>
                <dd className="mt-1 font-mono">{simulation.frame}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-subtle)]">Seed</dt>
                <dd className="mt-1 font-mono">{simulation.seed}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-subtle)]">Final eff.</dt>
                <dd className="mt-1 font-mono">
                  {formatPercent(finalPoint.effectiveness)}
                </dd>
              </div>
            </dl>
          </div>
        </header>

        <div className="grid gap-5 xl:grid-cols-[22rem_minmax(0,1fr)]">
          <ControlPanel
            config={simulation.config}
            onUpdate={simulation.updateConfig}
          />

          <div className="grid min-w-0 gap-5">
            <PlaybackControls
              frame={simulation.frame}
              isPlaying={simulation.isPlaying}
              maxFrame={simulation.maxFrame}
              onReroll={simulation.reroll}
              onReset={simulation.reset}
              onRestoreDefaults={simulation.restoreDefaults}
              onScrub={simulation.scrubTo}
              onToggle={simulation.togglePlayback}
            />

            <MetricStrip
              current={simulation.current}
              flags={simulation.result.flags}
            />

            <div className="grid gap-5 2xl:grid-cols-[minmax(0,1.45fr)_minmax(20rem,0.75fr)]">
              <TimelineChart
                flags={simulation.result.flags}
                frame={simulation.frame}
                points={simulation.result.points}
              />
              <EventLog
                current={simulation.current}
                events={simulation.result.mutationEvents}
                flags={simulation.result.flags}
              />
            </div>

            <div className="grid gap-5 2xl:grid-cols-[minmax(0,1fr)_22rem]">
              <CellGrid current={simulation.current} />
              <section className="rounded-lg border border-[var(--color-line)] bg-[color-mix(in_oklch,var(--color-panel)_88%,transparent)] p-4">
                <h2 className="font-[family-name:var(--font-display)] text-[length:var(--text-lg)]">
                  Final report
                </h2>
                <dl className="mt-4 grid gap-3 text-sm">
                  <div className="flex justify-between gap-3 border-b border-[var(--color-line)] pb-2">
                    <dt className="text-[var(--color-muted)]">Sensitive</dt>
                    <dd className="font-mono">
                      {formatPopulation(finalPoint.sensitive)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-[var(--color-line)] pb-2">
                    <dt className="text-[var(--color-muted)]">Resistant</dt>
                    <dd className="font-mono">
                      {formatPopulation(finalPoint.resistant)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-[var(--color-line)] pb-2">
                    <dt className="text-[var(--color-muted)]">Hyper-resistant</dt>
                    <dd className="font-mono">
                      {formatPopulation(finalPoint.hyper)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-[var(--color-line)] pb-2">
                    <dt className="text-[var(--color-muted)]">Mutation events</dt>
                    <dd className="font-mono">
                      {simulation.result.mutationEvents.length}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[var(--color-muted)]">Total load</dt>
                    <dd className="font-mono">{formatPopulation(finalPoint.total)}</dd>
                  </div>
                </dl>
              </section>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
