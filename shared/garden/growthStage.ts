/**
 * Pure rate → garden growth stage id (SC-4 / Insights thresholds).
 * Labels and icons stay in UI wrappers (Plan 13-05).
 * Phase 28: presentation layer (wilt/empty) over engine bands — RED stub until GREEN.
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
 * RED stub: compiles so resolveGardenPresentation tests can fail on assertions.
 * Intentionally never returns wilt/empty — GREEN replaces with D-01..D-05 logic.
 */
export function resolveGardenPresentation(input: {
  resolveRate: number;
  entryCount: number;
  previousPresentation?: GardenPresentationId | null;
}): {
  engineStage: GrowthStageId;
  presentation: GardenPresentationId;
  leftWilt: boolean;
} {
  const engineStage = growthStageFromRate(input.resolveRate);
  return { engineStage, presentation: engineStage, leftWilt: false };
}
