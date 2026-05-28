# Antibiotic Resistance Console

Interactive Next.js dashboard for the CN101 bacterial resistance model. The app runs a 120-generation client-side simulation with Euler integration, logistic crowding, antibiotic attrition, and stochastic mutation transfer.

## Component Tree

```text
app/
  layout.tsx
  page.tsx
  globals.css
src/
  components/
    ResistanceConsole.tsx
    ControlPanel.tsx
    PlaybackControls.tsx
    MetricStrip.tsx
    TimelineChart.tsx
    CellGrid.tsx
    EventLog.tsx
  hooks/
    useResistanceSimulation.ts
  lib/
    simulation.ts
    simulationTypes.ts
tokens.css
```

## State Hook Structure

`useResistanceSimulation` owns the app state:

- `config`: initial populations, carrying capacity, mutation probabilities, kill efficiencies, fixed growth rates, time steps, and `dt`.
- `seed`: deterministic stochastic run seed; reroll increments it.
- `frame`: current generation for playback and scrubbing.
- `isPlaying`: playback loop state.
- `result`: memoized timeline from `runResistanceSimulation(config, seed)`.
- Actions: `updateConfig`, `togglePlayback`, `scrubTo`, `reset`, `reroll`, and `restoreDefaults`.

The solver precomputes the full generation series after every config or seed change. Playback uses `requestAnimationFrame` to advance frames without recomputing the numerical model.

## Model

For each generation:

```text
crowding = (N_S + N_R + N_H) / K
dS = rS * N_S * (1 - crowding) - dS_kill * N_S - mutate_SR
dR = rR * N_R * (1 - crowding) - dR_kill * N_R + mutate_SR - mutate_RH
dH = rH * N_H * (1 - crowding) - dH_kill * N_H + mutate_RH
```

Mutation counts use a seeded binomial approximation for `S->R` and `R->H`. The dashboard tracks the generation where `N_R + N_H > N_S` and the first generation where antibiotic effectiveness falls below `10%`.

## Local Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Build

```bash
npm run build
npm run start
```

## Vercel

Push this repository to GitHub, import it in Vercel as a Next.js project, and keep the default build settings:

```text
Install command: npm install
Build command: npm run build
Output: .next
```
