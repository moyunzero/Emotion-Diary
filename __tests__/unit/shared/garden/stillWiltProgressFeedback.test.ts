/**
 * Phase 28-05 — still-wilt progress feedback arming (G-28-2 / D-05 dead zone)
 */

import { shouldArmStillWiltProgressFeedback } from '../../../../shared/garden/stillWiltProgressFeedback';

describe('shouldArmStillWiltProgressFeedback', () => {
  it('arms when wilt, not leftWilt, prior known, and resolveRate rose', () => {
    expect(
      shouldArmStillWiltProgressFeedback({
        leftWilt: false,
        presentation: 'wilt',
        priorResolveRate: 0,
        nextResolveRate: 0.1,
      }),
    ).toBe(true);
  });

  it('does not arm when leftWilt (revive owns that path)', () => {
    expect(
      shouldArmStillWiltProgressFeedback({
        leftWilt: true,
        presentation: 'sprout',
        priorResolveRate: 0.25,
        nextResolveRate: 0.32,
      }),
    ).toBe(false);
  });

  it('does not arm when presentation is not wilt', () => {
    expect(
      shouldArmStillWiltProgressFeedback({
        leftWilt: false,
        presentation: 'seed',
        priorResolveRate: 0,
        nextResolveRate: 0.15,
      }),
    ).toBe(false);
  });

  it('does not arm on first paint (priorResolveRate null) even if wilt', () => {
    expect(
      shouldArmStillWiltProgressFeedback({
        leftWilt: false,
        presentation: 'wilt',
        priorResolveRate: null,
        nextResolveRate: 0.1,
      }),
    ).toBe(false);
  });

  it('does not arm when nextResolveRate is unchanged or lower', () => {
    expect(
      shouldArmStillWiltProgressFeedback({
        leftWilt: false,
        presentation: 'wilt',
        priorResolveRate: 0.1,
        nextResolveRate: 0.1,
      }),
    ).toBe(false);
    expect(
      shouldArmStillWiltProgressFeedback({
        leftWilt: false,
        presentation: 'wilt',
        priorResolveRate: 0.15,
        nextResolveRate: 0.1,
      }),
    ).toBe(false);
  });

  // Cross-link G-28-2: insufficient leave-wilt bump → feedback path, not revive
  it('insufficient leave-wilt bump (0 → 0.1) arms feedback helper, not leftWilt', () => {
    expect(
      shouldArmStillWiltProgressFeedback({
        leftWilt: false,
        presentation: 'wilt',
        priorResolveRate: 0,
        nextResolveRate: 0.1,
      }),
    ).toBe(true);
  });
});
