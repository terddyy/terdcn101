"use client";

import { motion, useReducedMotion } from "motion/react";
import { Activity, AlertTriangle, Biohazard, ShieldCheck } from "lucide-react";
import { formatPercent, formatPopulation } from "@/lib/simulation";
import type { SimulationFlags, SimulationPoint } from "@/lib/simulationTypes";

type MetricStripProps = {
  current: SimulationPoint;
  flags: SimulationFlags;
};

function MetricCard({
  icon,
  label,
  tone = "neutral",
  value,
}: {
  icon: React.ReactNode;
  label: string;
  tone?: "neutral" | "warning" | "danger" | "success";
  value: string;
}) {
  const toneClass = {
    neutral: "text-[var(--color-accent)]",
    warning: "text-[var(--color-warning)]",
    danger: "text-[var(--color-danger)]",
    success: "text-[var(--color-success)]",
  }[tone];

  return (
    <div className="rounded-lg border border-[var(--color-line)] bg-[color-mix(in_oklch,var(--color-panel)_88%,transparent)] p-4">
      <div className={`mb-4 ${toneClass}`}>{icon}</div>
      <p className="text-xs uppercase tracking-[0.14em] text-[var(--color-subtle)]">
        {label}
      </p>
      <p className="mt-2 font-[family-name:var(--font-display)] text-[length:var(--text-xl)] leading-none">
        {value}
      </p>
    </div>
  );
}

export function MetricStrip({ current, flags }: MetricStripProps) {
  const shouldReduceMotion = useReducedMotion();
  const motionProps = shouldReduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
    : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

  return (
    <motion.section
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      {...motionProps}
    >
      <MetricCard
        icon={<Activity size={22} />}
        label="Total population"
        value={formatPopulation(current.total)}
      />
      <MetricCard
        icon={<ShieldCheck size={22} />}
        label="Antibiotic efficiency"
        tone={current.effectiveness < 0.1 ? "danger" : "success"}
        value={formatPercent(current.effectiveness)}
      />
      <MetricCard
        icon={<Biohazard size={22} />}
        label="Resistant share"
        tone={current.resistantShare > 0.5 ? "warning" : "neutral"}
        value={formatPercent(current.resistantShare)}
      />
      <MetricCard
        icon={<AlertTriangle size={22} />}
        label="Failure point"
        tone={flags.criticalFailureGeneration === null ? "neutral" : "danger"}
        value={
          flags.criticalFailureGeneration === null
            ? "Not reached"
            : `Gen ${flags.criticalFailureGeneration}`
        }
      />
    </motion.section>
  );
}
