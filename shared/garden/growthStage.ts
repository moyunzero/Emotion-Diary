/**
 * Pure rate → garden growth stage id (SC-4 / Insights thresholds).
 * Labels and icons stay in UI wrappers (Plan 13-05).
 * Phase 28: presentation layer (wilt/empty) over engine bands (D-07/D-13).
 */

export type GrowthStageId = 'seed' | 'sprout' | 'seedling' | 'bud' | 'bloom';

export type GardenPresentationId = GrowthStageId | 'wilt' | 'empty';

export function growthStageFromRate(
  rate: number | null | undefined,
): GrowthStageId {
  const value = rate ?? 0;
  if (value >= 0.8) return 'bloom';
  if (value >= 0.6) return 'bud';
  if (value >= 0.4) return 'seedling';
  if (value >= 0.2) return 'sprout';
  return 'seed';
}

/**
 * Rate-only wilt + history gate + hysteresis (D-01, D-03..D-05, D-15).
 * Caller owns previousPresentation; revive chrome is UI-only (D-06).
 */
export function resolveGardenPresentation(input: {
  resolveRate: number | null | undefined;
  entryCount: number;
  previousPresentation?: GardenPresentationId | null;
}): {
  engineStage: GrowthStageId;
  presentation: GardenPresentationId;
  /** true when this call leaves wilt → UI may show transient 回春 */
  leftWilt: boolean;
} {
  const rate = input.resolveRate ?? 0;
  const engineStage = growthStageFromRate(rate);
  if (input.entryCount <= 0) {
    return { engineStage, presentation: 'empty', leftWilt: false };
  }
  const prev = input.previousPresentation ?? null;
  const wasWilt = prev === 'wilt';
  const canWilt = input.entryCount >= 5;
  let presentation: GardenPresentationId = engineStage;
  let leftWilt = false;
  if (canWilt) {
    if (wasWilt) {
      if (rate >= 0.3) {
        presentation = engineStage;
        leftWilt = true;
      } else {
        presentation = 'wilt';
      }
    } else if (rate < 0.2) {
      presentation = 'wilt';
    }
  }
  return { engineStage, presentation, leftWilt };
}
