/**
 * Pure arming helper for still-wilt progress feedback (G-28-2).
 * Leave-wilt threshold stays only in resolveGardenPresentation (D-05).
 */

import type { GardenPresentationId } from './growthStage';

export function shouldArmStillWiltProgressFeedback(_input: {
  leftWilt: boolean;
  presentation: GardenPresentationId;
  priorResolveRate: number | null;
  nextResolveRate: number;
}): boolean {
  // RED stub — always false until GREEN
  return false;
}
