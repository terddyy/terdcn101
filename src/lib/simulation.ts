import type {
  MutationEvent,
  PopulationConfig,
  SimulationFlags,
  SimulationPoint,
  SimulationResult,
} from "./simulationTypes";

export const DEFAULT_CONFIG: PopulationConfig = {
  initialSensitive: 5000,
  initialResistant: 80,
  initialHyper: 5,
  carryingCapacity: 10000,
  mutationSR: 0.008,
  mutationRH: 0.003,
  killSensitive: 0.35,
  killResistant: 0.1,
  killHyper: 0.02,
  growthSensitive: 0.8,
  growthResistant: 0.55,
  growthHyper: 0.4,
  timeSteps: 120,
  dt: 1,
};

const CRITICAL_FAILURE_THRESHOLD = 0.1;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function createSeededRng(seed: number) {
  let state = seed >>> 0;

  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function normalSample(rng: () => number) {
  const u = Math.max(rng(), Number.EPSILON);
  const v = Math.max(rng(), Number.EPSILON);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function binomialApproximation(trials: number, probability: number, rng: () => number) {
  const n = Math.max(0, Math.floor(trials));
  const p = clamp(probability, 0, 1);

  if (n === 0 || p === 0) {
    return 0;
  }

  if (p === 1) {
    return n;
  }

  const mean = n * p;
  const variance = mean * (1 - p);

  if (n <= 600 || mean < 20) {
    let hits = 0;
    for (let i = 0; i < n; i += 1) {
      if (rng() < p) {
        hits += 1;
      }
    }
    return hits;
  }

  return Math.round(clamp(mean + normalSample(rng) * Math.sqrt(variance), 0, n));
}

function makePoint(
  generation: number,
  sensitive: number,
  resistant: number,
  hyper: number,
  carryingCapacity: number,
  mutationSR = 0,
  mutationRH = 0,
): SimulationPoint {
  const total = sensitive + resistant + hyper;
  const effectiveness = total > 0 ? sensitive / total : 0;
  const resistantShare = total > 0 ? (resistant + hyper) / total : 0;

  return {
    generation,
    sensitive,
    resistant,
    hyper,
    total,
    crowding: carryingCapacity > 0 ? total / carryingCapacity : 0,
    effectiveness,
    resistantShare,
    mutationSR,
    mutationRH,
  };
}

export function runResistanceSimulation(
  config: PopulationConfig,
  seed = 42,
): SimulationResult {
  const rng = createSeededRng(seed);
  const steps = Math.max(2, Math.floor(config.timeSteps));
  const points: SimulationPoint[] = [
    makePoint(
      0,
      config.initialSensitive,
      config.initialResistant,
      config.initialHyper,
      config.carryingCapacity,
    ),
  ];
  const mutationEvents: MutationEvent[] = [];

  for (let generation = 0; generation < steps - 1; generation += 1) {
    const current = points[generation];

    if (current.total <= 0) {
      points.push(makePoint(generation + 1, 0, 0, 0, config.carryingCapacity));
      continue;
    }

    const crowding = current.total / config.carryingCapacity;
    const availableGrowth = 1 - crowding;
    const mutateSR = binomialApproximation(
      current.sensitive,
      config.mutationSR,
      rng,
    );
    const mutateRH = binomialApproximation(
      current.resistant,
      config.mutationRH,
      rng,
    );

    const dSensitive =
      config.growthSensitive * current.sensitive * availableGrowth -
      config.killSensitive * current.sensitive -
      mutateSR;
    const dResistant =
      config.growthResistant * current.resistant * availableGrowth -
      config.killResistant * current.resistant +
      mutateSR -
      mutateRH;
    const dHyper =
      config.growthHyper * current.hyper * availableGrowth -
      config.killHyper * current.hyper +
      mutateRH;

    if (mutateSR > 0) {
      mutationEvents.push({
        generation,
        type: "S->R",
        count: mutateSR,
      });
    }

    if (mutateRH > 0) {
      mutationEvents.push({
        generation,
        type: "R->H",
        count: mutateRH,
      });
    }

    points.push(
      makePoint(
        generation + 1,
        Math.max(current.sensitive + dSensitive * config.dt, 0),
        Math.max(current.resistant + dResistant * config.dt, 0),
        Math.max(current.hyper + dHyper * config.dt, 0),
        config.carryingCapacity,
        mutateSR,
        mutateRH,
      ),
    );
  }

  const flags: SimulationFlags = {
    dominanceGeneration:
      points.find((point) => point.resistant + point.hyper > point.sensitive)
        ?.generation ?? null,
    criticalFailureGeneration:
      points.find((point) => point.effectiveness < CRITICAL_FAILURE_THRESHOLD)
        ?.generation ?? null,
  };

  return {
    points,
    mutationEvents,
    flags,
  };
}

export function formatPopulation(value: number) {
  return Math.round(value).toLocaleString("en-US");
}

export function formatPercent(value: number, precision = 1) {
  return `${(value * 100).toFixed(precision)}%`;
}
