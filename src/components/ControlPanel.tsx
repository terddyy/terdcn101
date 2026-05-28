"use client";

import type { PopulationConfig } from "@/lib/simulationTypes";

type NumericControlProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  onChange: (value: number) => void;
};

function NumericControl({
  label,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
}: NumericControlProps) {
  const displayValue = step < 0.01 ? value.toFixed(4) : step < 1 ? value.toFixed(3) : value;

  return (
    <label className="grid gap-2 rounded-md border border-[var(--color-line)] bg-[color-mix(in_oklch,var(--color-panel)_82%,transparent)] p-3">
      <span className="flex items-center justify-between gap-3 text-[length:var(--text-xs)] uppercase tracking-[0.12em] text-[var(--color-muted)]">
        {label}
        <span className="font-mono text-[var(--color-text)]">
          {displayValue}
          {suffix}
        </span>
      </span>
      <span className="grid grid-cols-[minmax(0,1fr)_5.8rem] items-center gap-3">
        <input
          aria-label={label}
          className="h-2 min-w-0 appearance-none rounded-full bg-[var(--color-rail)] accent-[var(--color-accent)]"
          max={max}
          min={min}
          onChange={(event) => onChange(Number(event.target.value))}
          step={step}
          type="range"
          value={value}
        />
        <input
          aria-label={`${label} numeric value`}
          className="w-full rounded-sm border border-[var(--color-line)] bg-[var(--color-void-2)] px-2 py-1 text-right font-mono text-[length:var(--text-xs)] text-[var(--color-text)]"
          max={max}
          min={min}
          onChange={(event) => onChange(Number(event.target.value))}
          step={step}
          type="number"
          value={value}
        />
      </span>
    </label>
  );
}

type ControlPanelProps = {
  config: PopulationConfig;
  onUpdate: <Key extends keyof PopulationConfig>(
    key: Key,
    value: PopulationConfig[Key],
  ) => void;
};

export function ControlPanel({ config, onUpdate }: ControlPanelProps) {
  return (
    <aside className="grid content-start gap-4">
      <section className="rounded-lg border border-[var(--color-line)] bg-[color-mix(in_oklch,var(--color-panel)_88%,transparent)] p-4 shadow-2xl shadow-black/20">
        <h2 className="font-[family-name:var(--font-display)] text-[length:var(--text-lg)]">
          Initial populations
        </h2>
        <div className="mt-4 grid gap-3">
          <NumericControl
            label="Sensitive N_S"
            max={12000}
            min={0}
            onChange={(value) => onUpdate("initialSensitive", value)}
            step={50}
            value={config.initialSensitive}
          />
          <NumericControl
            label="Resistant N_R"
            max={5000}
            min={0}
            onChange={(value) => onUpdate("initialResistant", value)}
            step={10}
            value={config.initialResistant}
          />
          <NumericControl
            label="Hyper N_H"
            max={1200}
            min={0}
            onChange={(value) => onUpdate("initialHyper", value)}
            step={1}
            value={config.initialHyper}
          />
          <NumericControl
            label="Capacity K"
            max={30000}
            min={1000}
            onChange={(value) => onUpdate("carryingCapacity", value)}
            step={250}
            value={config.carryingCapacity}
          />
        </div>
      </section>

      <section className="rounded-lg border border-[var(--color-line)] bg-[color-mix(in_oklch,var(--color-panel)_88%,transparent)] p-4 shadow-2xl shadow-black/20">
        <h2 className="font-[family-name:var(--font-display)] text-[length:var(--text-lg)]">
          Mutation pressure
        </h2>
        <div className="mt-4 grid gap-3">
          <NumericControl
            label="P S->R"
            max={0.04}
            min={0}
            onChange={(value) => onUpdate("mutationSR", value)}
            step={0.0005}
            value={config.mutationSR}
          />
          <NumericControl
            label="P R->H"
            max={0.02}
            min={0}
            onChange={(value) => onUpdate("mutationRH", value)}
            step={0.00025}
            value={config.mutationRH}
          />
        </div>
      </section>

      <section className="rounded-lg border border-[var(--color-line)] bg-[color-mix(in_oklch,var(--color-panel)_88%,transparent)] p-4 shadow-2xl shadow-black/20">
        <h2 className="font-[family-name:var(--font-display)] text-[length:var(--text-lg)]">
          Kill efficiencies
        </h2>
        <div className="mt-4 grid gap-3">
          <NumericControl
            label="Sensitive d"
            max={0.8}
            min={0}
            onChange={(value) => onUpdate("killSensitive", value)}
            step={0.01}
            value={config.killSensitive}
          />
          <NumericControl
            label="Resistant d"
            max={0.5}
            min={0}
            onChange={(value) => onUpdate("killResistant", value)}
            step={0.01}
            value={config.killResistant}
          />
          <NumericControl
            label="Hyper d"
            max={0.25}
            min={0}
            onChange={(value) => onUpdate("killHyper", value)}
            step={0.005}
            value={config.killHyper}
          />
        </div>
      </section>
    </aside>
  );
}
