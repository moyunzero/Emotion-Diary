/**
 * Phase 28 / D-17 — characterization: old three-bucket pot vs resolveGardenPresentation.
 * Legacy classifier is TEST-LOCAL ONLY (clone of retired getFlowerPotStatus thresholds).
 * intentionalDiff rows document STAGE-03 cutover; do not "fix" them back to alignment.
 */

import fs from 'fs';
import path from 'path';
import {
  resolveGardenPresentation,
  type GardenPresentationId,
} from '../../../../shared/garden/growthStage';

type LegacyPotStatus = 'blooming' | 'growing' | 'needWater';

/**
 * Test-local clone of the retired Insights dual-engine helper (0.7 / 0.3 buckets).
 * Must NOT be imported from production — D-12 / T-28-04.
 */
function legacyFlowerPotStatus(resolveRate: number): LegacyPotStatus {
  if (resolveRate >= 0.7) return 'blooming';
  if (resolveRate >= 0.3) return 'growing';
  return 'needWater';
}

const root = path.join(__dirname, '../../../..');

function readRepoFile(relPath: string): string {
  const abs = path.join(root, relPath);
  expect(fs.existsSync(abs)).toBe(true);
  return fs.readFileSync(abs, 'utf8');
}

/** Stage-switch cases keyed on retired pot vocabulary (not bloomingColor props). */
const RETIRED_STAGE_SWITCH =
  /case\s+['"](?:blooming|growing|needWater)['"]/;

type DiffRow = {
  rate: number;
  entryCount: number;
  previousPresentation?: GardenPresentationId | null;
  old: LegacyPotStatus;
  newPresentation: GardenPresentationId;
  intentionalDiff: boolean;
  note: string;
};

const DIFF_ROWS: DiffRow[] = [
  {
    rate: 0.8,
    entryCount: 10,
    old: 'blooming',
    newPresentation: 'bloom',
    intentionalDiff: false,
    note: 'aligned high-rate bloom',
  },
  {
    rate: 0.5,
    entryCount: 10,
    old: 'growing',
    newPresentation: 'seedling',
    intentionalDiff: true,
    note: 'intentionalDiff: mid growing → five-band seedling',
  },
  {
    rate: 0.1,
    entryCount: 2,
    old: 'needWater',
    newPresentation: 'seed',
    intentionalDiff: true,
    note: 'intentionalDiff: low rate + short history → seed not wilt',
  },
  {
    rate: 0.1,
    entryCount: 6,
    old: 'needWater',
    newPresentation: 'wilt',
    intentionalDiff: true,
    note: 'intentionalDiff: wilt gate (≥5 + rate<0.2)',
  },
  {
    rate: 0,
    entryCount: 0,
    old: 'needWater',
    newPresentation: 'empty',
    intentionalDiff: true,
    note: 'intentionalDiff: empty ≠ needWater / wilt',
  },
  // Boundary-ish STAGE-03 edges around 0.2 / 0.3
  {
    rate: 0.2,
    entryCount: 6,
    old: 'needWater',
    newPresentation: 'sprout',
    intentionalDiff: true,
    note: 'intentionalDiff: rate exactly 0.2 → sprout (not wilt enter; old still needWater)',
  },
  {
    rate: 0.299,
    entryCount: 6,
    previousPresentation: 'wilt',
    old: 'needWater',
    newPresentation: 'wilt',
    intentionalDiff: true,
    note: 'intentionalDiff: hysteresis dead zone stays wilt until ≥0.3',
  },
  {
    rate: 0.3,
    entryCount: 6,
    previousPresentation: 'wilt',
    old: 'growing',
    newPresentation: 'sprout',
    intentionalDiff: true,
    note: 'intentionalDiff: leave wilt at ≥0.3 → engine sprout vs old growing',
  },
];

describe('growthPresentation differential (D-17 / STAGE-03)', () => {
  it.each(DIFF_ROWS)(
    'rate $rate / count $entryCount → $newPresentation (intentionalDiff=$intentionalDiff)',
    (row) => {
      const old = legacyFlowerPotStatus(row.rate);
      expect(old).toBe(row.old);

      const { presentation } = resolveGardenPresentation({
        resolveRate: row.rate,
        entryCount: row.entryCount,
        previousPresentation: row.previousPresentation ?? null,
      });
      expect(presentation).toBe(row.newPresentation);

      // intentionalDiff is characterization metadata (D-17); document in notes when true.
      if (row.intentionalDiff) {
        expect(row.note).toMatch(/intentionalDiff/);
      }
    },
  );
});

describe('no production dual-engine callers (D-12 / D-17)', () => {
  const PRODUCTION_FILES = [
    'components/Insights/utils.tsx',
    'components/Insights/RelationshipGarden.tsx',
    'features/personTimeline/PersonTimelineScreen.tsx',
  ] as const;

  it.each(PRODUCTION_FILES)(
    '%s has no getFlowerPotStatus and no retired pot stage switches',
    (relPath) => {
      const source = readRepoFile(relPath);
      expect(source).not.toMatch(/getFlowerPotStatus/);
      expect(source).not.toMatch(RETIRED_STAGE_SWITCH);
    },
  );

  it('utils.tsx has no dual-engine 0.7 / 0.3 threshold comparisons', () => {
    const source = readRepoFile('components/Insights/utils.tsx');
    expect(source).not.toMatch(/>=\s*0\.7|>=\s*0\.3/);
  });
});
