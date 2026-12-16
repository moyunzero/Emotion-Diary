/**
 * Pure resolve-rate: resolved / excludeSoftDeleted denominator (SSoT).
 * RED stub — intentionally wrong until GREEN.
 */

import { MoodEntry } from '@/types';

export function computeResolveRate(_entries: readonly MoodEntry[]): number {
  return 0.5;
}
