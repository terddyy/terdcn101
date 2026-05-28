"use client";

import { motion, useReducedMotion } from "motion/react";
import type { SimulationPoint } from "@/lib/simulationTypes";

type CellGridProps = {
  current: SimulationPoint;
};

const GRID_CELLS = 180;
const GRID_COLUMNS = 18;

function classifyCell(index: number, current: SimulationPoint) {
  const total = Math.max(current.total, 1);
  const sensitiveEnd = current.sensitive / total;
  const resistantEnd = sensitiveEnd + current.resistant / total;
  const normalized = index / GRID_CELLS;

  if (normalized < sensitiveEnd) {
    return "sensitive";
  }

  if (normalized < resistantEnd) {
    return "resistant";
  }

  return "hyper";
}

export function CellGrid({ current }: CellGridProps) {
  const shouldReduceMotion = useReducedMotion();
  const density = Math.min(current.total / 10000, 1.2);
  const activeCells = Math.round(Math.min(GRID_CELLS, GRID_CELLS * density));

  return (
    <section className="rounded-lg border border-[var(--color-line)] bg-[color-mix(in_oklch,var(--color-panel)_88%,transparent)] p-4">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-[length:var(--text-lg)]">
            Resistance field
          </h2>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Density follows total load; color follows strain share.
          </p>
        </div>
        <p className="font-mono text-xs text-[var(--color-subtle)]">
          crowding {current.crowding.toFixed(2)} K
        </p>
      </div>
      <div
        className="grid gap-1 rounded-md border border-[var(--color-line)] bg-[var(--color-void)] p-3"
        style={{ gridTemplateColumns: `repeat(${GRID_COLUMNS}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: GRID_CELLS }).map((_, index) => {
          const strain = classifyCell(index, current);
          const isActive = index < activeCells;
          const color = {
            sensitive: "var(--color-sensitive)",
            resistant: "var(--color-resistant)",
            hyper: "var(--color-hyper)",
          }[strain];

          return (
            <motion.svg
              aria-hidden="true"
              className="aspect-square w-full"
              initial={false}
              key={index}
              viewBox="0 0 10 10"
            >
              <motion.rect
                animate={{
                  opacity: isActive ? 0.92 : 0.12,
                  scale: isActive ? (strain === "hyper" ? 0.92 : 0.78) : 0.48,
                }}
                fill={color}
                height="8"
                rx={strain === "hyper" ? 1 : 3}
                transition={{
                  duration: shouldReduceMotion ? 0.12 : 0.32,
                  ease: [0.22, 1, 0.36, 1],
                }}
                width="8"
                x="1"
                y="1"
              />
            </motion.svg>
          );
        })}
      </div>
    </section>
  );
}
