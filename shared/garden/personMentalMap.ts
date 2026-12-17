/**
 * Pure person mental-map model (MAP-01 / D-07 / D-08 / D-13).
 * Temperature = mood-weather mode over recent entries — never resolveRate, never content.
 */

import type { MoodEntry } from '../../types';
import type { GardenPresentationId } from './growthStage';
import {
  moodLevelToWeatherStripKey,
  type WeatherStripKey,
} from '../mood/weatherStrip';

export type PersonMentalMapModel = {
  entryCount: number;
  weatherMode: WeatherStripKey | null;
  presentation: GardenPresentationId;
};

/** Milder → heavier (D-07 / UI-SPEC tie-break). */
const WEATHER_MILDNESS: Record<WeatherStripKey, number> = {
  sunny: 0,
  cloudy: 1,
  rainy: 2,
  stormy: 3,
};

const WEATHER_WINDOW = 7;

/**
 * Build mental-map observation keys from person-filtered entries + presentation passthrough.
 * Does not call resolveGardenPresentation / growthStageFromRate.
 */
export function buildPersonMentalMap(input: {
  entries: readonly MoodEntry[];
  presentation: GardenPresentationId;
}): PersonMentalMapModel {
  const entryCount = input.entries.length;
  if (entryCount === 0) {
    return {
      entryCount: 0,
      weatherMode: null,
      presentation: input.presentation,
    };
  }

  const windowSize = Math.min(WEATHER_WINDOW, entryCount);
  const window = [...input.entries]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, windowSize);

  const counts: Record<WeatherStripKey, number> = {
    sunny: 0,
    cloudy: 0,
    rainy: 0,
    stormy: 0,
  };
  for (const entry of window) {
    counts[moodLevelToWeatherStripKey(entry.moodLevel)] += 1;
  }

  let weatherMode: WeatherStripKey | null = null;
  let bestCount = 0;
  for (const key of Object.keys(counts) as WeatherStripKey[]) {
    const count = counts[key];
    if (count === 0) continue;
    if (
      weatherMode == null ||
      count > bestCount ||
      (count === bestCount &&
        WEATHER_MILDNESS[key] < WEATHER_MILDNESS[weatherMode])
    ) {
      weatherMode = key;
      bestCount = count;
    }
  }

  return {
    entryCount,
    weatherMode,
    presentation: input.presentation,
  };
}
