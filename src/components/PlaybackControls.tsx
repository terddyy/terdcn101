"use client";

import { Pause, Play, RotateCcw, Shuffle, SkipBack } from "lucide-react";

type PlaybackControlsProps = {
  frame: number;
  isPlaying: boolean;
  maxFrame: number;
  onReset: () => void;
  onReroll: () => void;
  onRestoreDefaults: () => void;
  onScrub: (frame: number) => void;
  onToggle: () => void;
};

function IconButton({
  children,
  label,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={label}
      className="inline-grid h-10 w-10 place-items-center rounded-md border border-[var(--color-line)] bg-[var(--color-panel)] text-[var(--color-text)] transition hover:border-[var(--color-line-strong)] hover:bg-[var(--color-panel-2)] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50"
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

export function PlaybackControls({
  frame,
  isPlaying,
  maxFrame,
  onReset,
  onReroll,
  onRestoreDefaults,
  onScrub,
  onToggle,
}: PlaybackControlsProps) {
  return (
    <section className="rounded-lg border border-[var(--color-line)] bg-[color-mix(in_oklch,var(--color-panel)_88%,transparent)] p-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--color-accent)] px-4 text-sm font-semibold text-[var(--color-void)] transition hover:brightness-110 active:translate-y-px"
          onClick={onToggle}
          type="button"
        >
          {isPlaying ? <Pause size={17} /> : <Play size={17} />}
          {isPlaying ? "Pause" : "Play"}
        </button>
        <IconButton label="Reset frame" onClick={onReset}>
          <SkipBack size={17} />
        </IconButton>
        <IconButton label="Reroll stochastic seed" onClick={onReroll}>
          <Shuffle size={17} />
        </IconButton>
        <button
          className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--color-line)] bg-[var(--color-panel)] px-3 text-sm text-[var(--color-muted)] transition hover:border-[var(--color-line-strong)] hover:text-[var(--color-text)] active:translate-y-px"
          onClick={onRestoreDefaults}
          type="button"
        >
          <RotateCcw size={16} />
          Defaults
        </button>
      </div>
      <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
        <span className="font-mono text-xs text-[var(--color-muted)]">0</span>
        <input
          aria-label="Scrub generation timeline"
          className="h-2 min-w-0 appearance-none rounded-full bg-[var(--color-rail)] accent-[var(--color-accent)]"
          max={maxFrame}
          min={0}
          onChange={(event) => onScrub(Number(event.target.value))}
          step={1}
          type="range"
          value={frame}
        />
        <span className="font-mono text-xs text-[var(--color-muted)]">
          {maxFrame}
        </span>
      </div>
    </section>
  );
}
