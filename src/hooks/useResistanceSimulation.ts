"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_CONFIG,
  runResistanceSimulation,
} from "@/lib/simulation";
import type { PopulationConfig } from "@/lib/simulationTypes";

const FRAME_MS = 120;

export function useResistanceSimulation() {
  const [config, setConfig] = useState<PopulationConfig>(DEFAULT_CONFIG);
  const [seed, setSeed] = useState(42);
  const [frame, setFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const lastTickRef = useRef<number | null>(null);
  const carryRef = useRef(0);

  const result = useMemo(
    () => runResistanceSimulation(config, seed),
    [config, seed],
  );

  const maxFrame = result.points.length - 1;
  const current = result.points[Math.min(frame, maxFrame)];

  const updateConfig = useCallback(
    <Key extends keyof PopulationConfig>(key: Key, value: PopulationConfig[Key]) => {
      setConfig((currentConfig) => ({
        ...currentConfig,
        [key]: value,
      }));
      setFrame(0);
      setIsPlaying(false);
    },
    [],
  );

  const reset = useCallback(() => {
    setFrame(0);
    setIsPlaying(false);
  }, []);

  const reroll = useCallback(() => {
    setSeed((currentSeed) => currentSeed + 1);
    setFrame(0);
    setIsPlaying(false);
  }, []);

  const restoreDefaults = useCallback(() => {
    setConfig(DEFAULT_CONFIG);
    setSeed(42);
    setFrame(0);
    setIsPlaying(false);
  }, []);

  const scrubTo = useCallback(
    (nextFrame: number) => {
      setFrame(Math.max(0, Math.min(Math.round(nextFrame), maxFrame)));
      setIsPlaying(false);
    },
    [maxFrame],
  );

  const togglePlayback = useCallback(() => {
    setIsPlaying((playing) => !playing);
  }, []);

  useEffect(() => {
    if (!isPlaying) {
      lastTickRef.current = null;
      carryRef.current = 0;
      return;
    }

    let animationId = 0;

    const tick = (timestamp: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = timestamp;
      }

      const delta = timestamp - lastTickRef.current;
      lastTickRef.current = timestamp;
      carryRef.current += delta;

      if (carryRef.current >= FRAME_MS) {
        const steps = Math.floor(carryRef.current / FRAME_MS);
        carryRef.current %= FRAME_MS;

        setFrame((currentFrame) => {
          const nextFrame = Math.min(currentFrame + steps, maxFrame);
          if (nextFrame >= maxFrame) {
            setIsPlaying(false);
          }
          return nextFrame;
        });
      }

      animationId = window.requestAnimationFrame(tick);
    };

    animationId = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(animationId);
  }, [isPlaying, maxFrame]);

  return {
    config,
    current,
    frame,
    isPlaying,
    maxFrame,
    result,
    seed,
    reset,
    reroll,
    restoreDefaults,
    scrubTo,
    togglePlayback,
    updateConfig,
  };
}
