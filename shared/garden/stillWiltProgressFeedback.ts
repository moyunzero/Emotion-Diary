/**
 * Pure arming helper for still-wilt progress feedback (G-28-2).
 * Leave-wilt threshold stays only in resolveGardenPresentation (D-05).
 */

import type { GardenPresentationId } from './growthStage';

export function shouldArmStillWiltProgressFeedback(input: {
  leftWilt: boolean;
  presentation: GardenPresentationId;
  priorResolveRate: number | null;
  nextResolveRate: number;
}): boolean {
  if (input.leftWilt) return false;
  if (input.presentation !== 'wilt') return false;
  if (input.priorResolveRate == null) return false;
  return input.nextResolveRate > input.priorResolveRate;
}
