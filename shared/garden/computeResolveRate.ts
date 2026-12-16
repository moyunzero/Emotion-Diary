/**
 * Pure resolve-rate: resolved / excludeSoftDeleted denominator (SSoT).
 */

import { excludeSoftDeletedEntries } from '@/shared/entries/visibility';
import { MoodEntry, Status } from '@/types';

export function computeResolveRate(entries: readonly MoodEntry[]): number {
  const visible = excludeSoftDeletedEntries([...entries]);
  if (visible.length === 0) {
    return 0;
  }
  const resolved = visible.filter((e) => e.status === Status.RESOLVED).length;
  return resolved / visible.length;
}
