/**
 * Wave 0 RED — shared/garden/growthStage
 * SC-4 thresholds: seed / sprout(0.2) / seedling(0.4) / bud(0.6) / bloom(0.8)
 * Phase 28: resolveGardenPresentation gate / hysteresis / empty≠wilt
 */

import {
  growthStageFromRate,
  resolveGardenPresentation,
  type GardenPresentationId,
} from '../../../../shared/garden/growthStage';

describe('growthStageFromRate', () => {
  it('null / undefined / 0 → seed', () => {
    expect(growthStageFromRate(null)).toBe('seed');
    expect(growthStageFromRate(undefined)).toBe('seed');
    expect(growthStageFromRate(0)).toBe('seed');
  });

  it('boundaries: ≥0.2 sprout, ≥0.4 seedling, ≥0.6 bud, ≥0.8 bloom', () => {
    expect(growthStageFromRate(0.2)).toBe('sprout');
    expect(growthStageFromRate(0.4)).toBe('seedling');
    expect(growthStageFromRate(0.6)).toBe('bud');
    expect(growthStageFromRate(0.8)).toBe('bloom');
    expect(growthStageFromRate(1)).toBe('bloom');
  });

  it('just-below each threshold maps to previous stage', () => {
    expect(growthStageFromRate(0.199)).toBe('seed');
    expect(growthStageFromRate(0.399)).toBe('sprout');
    expect(growthStageFromRate(0.599)).toBe('seedling');
    expect(growthStageFromRate(0.799)).toBe('bud');
  });
});

describe('resolveGardenPresentation', () => {
  it('entryCount 0 → presentation empty; leftWilt false (D-03)', () => {
    const result = resolveGardenPresentation({
      resolveRate: 0,
      entryCount: 0,
    });
    expect(result.presentation).toBe('empty');
    expect(result.leftWilt).toBe(false);
    expect(result.engineStage).toBe('seed');
  });

  it('entryCount 4, resolveRate 0 → seed not wilt (D-04 gate)', () => {
    const result = resolveGardenPresentation({
      resolveRate: 0,
      entryCount: 4,
    });
    expect(result.presentation).toBe('seed');
    expect(result.leftWilt).toBe(false);
  });

  it('entryCount 6, resolveRate 0.1, previous null → wilt (D-04)', () => {
    const result = resolveGardenPresentation({
      resolveRate: 0.1,
      entryCount: 6,
      previousPresentation: null,
    });
    expect(result.presentation).toBe('wilt');
    expect(result.leftWilt).toBe(false);
    expect(result.engineStage).toBe('seed');
  });

  it('hysteresis sequence [0.15, 0.25, 0.25, 0.32] leaves wilt only at 0.32 (D-05)', () => {
    const rates = [0.15, 0.25, 0.25, 0.32];
    let previous: GardenPresentationId | null = 'wilt';
    const presentations: GardenPresentationId[] = [];
    const leftFlags: boolean[] = [];

    for (const resolveRate of rates) {
      const result = resolveGardenPresentation({
        resolveRate,
        entryCount: 6,
        previousPresentation: previous,
      });
      presentations.push(result.presentation);
      leftFlags.push(result.leftWilt);
      previous = result.presentation;
    }

    expect(presentations).toEqual(['wilt', 'wilt', 'wilt', 'sprout']);
    expect(leftFlags).toEqual([false, false, false, true]);
  });

  it('nullish resolveRate normalizes like growthStageFromRate (?? 0)', () => {
    const result = resolveGardenPresentation({
      // callers may pass nullish; API accepts number but clamp path uses ?? 0
      resolveRate: null as unknown as number,
      entryCount: 6,
    });
    expect(result.presentation).toBe('wilt');
    expect(result.engineStage).toBe('seed');
  });

  // G-28-2 / 28-05: leave-wilt vs dead-zone (D-05 locked at resolveRate >= 0.3)
  it('wilt memory + rate jump to >= 0.3 → leftWilt true (回春 arming)', () => {
    const result = resolveGardenPresentation({
      resolveRate: 0.32,
      entryCount: 10,
      previousPresentation: 'wilt',
    });
    expect(result.presentation).not.toBe('wilt');
    expect(result.leftWilt).toBe(true);
  });

  it('wilt memory + insufficient rate bump (< 0.3) → stays wilt, leftWilt false', () => {
    const fromZero = resolveGardenPresentation({
      resolveRate: 0.1,
      entryCount: 10,
      previousPresentation: 'wilt',
    });
    expect(fromZero.presentation).toBe('wilt');
    expect(fromZero.leftWilt).toBe(false);

    const nearGate = resolveGardenPresentation({
      resolveRate: 0.25,
      entryCount: 10,
      previousPresentation: 'wilt',
    });
    expect(nearGate.presentation).toBe('wilt');
    expect(nearGate.leftWilt).toBe(false);
  });
});
