/**
 * Revisit banner presentation id — garden presentation oracle (EASE-02 / D-05).
 */

import { excludeSoftDeletedEntries } from "@/shared/entries/visibility";
import { computeResolveRate } from "@/shared/garden/computeResolveRate";
import {
  resolveGardenPresentation,
  type GardenPresentationId,
} from "@/shared/garden/growthStage";
import { MoodEntry } from "@/types";

/**
 * Resolve presentation id for revisit banner title/subtitle keys.
 * Uses shared `resolveGardenPresentation` with previousPresentation omitted (D-05).
 * Do not call Insights `getGardenPresentationView` from shared/.
 */
export function resolveRevisitPresentationKey(
  entries: readonly MoodEntry[],
): GardenPresentationId {
  const visible = excludeSoftDeletedEntries([...entries]);
  const entryCount = visible.length;
  const resolveRate = computeResolveRate(entries);
  return resolveGardenPresentation({
    resolveRate,
    entryCount,
  }).presentation;
}
