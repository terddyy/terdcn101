export type PopulationKey = "sensitive" | "resistant" | "hyper";

export type PopulationConfig = {
  initialSensitive: number;
  initialResistant: number;
  initialHyper: number;
  carryingCapacity: number;
  mutationSR: number;
  mutationRH: number;
  killSensitive: number;
  killResistant: number;
  killHyper: number;
  growthSensitive: number;
  growthResistant: number;
  growthHyper: number;
  timeSteps: number;
  dt: number;
};

export type MutationEvent = {
  generation: number;
  type: "S->R" | "R->H";
  count: number;
};

export type SimulationPoint = {
  generation: number;
  sensitive: number;
  resistant: number;
  hyper: number;
  total: number;
  crowding: number;
  effectiveness: number;
  resistantShare: number;
  mutationSR: number;
  mutationRH: number;
};

export type SimulationFlags = {
  dominanceGeneration: number | null;
  criticalFailureGeneration: number | null;
};

export type SimulationResult = {
  points: SimulationPoint[];
  mutationEvents: MutationEvent[];
  flags: SimulationFlags;
};
