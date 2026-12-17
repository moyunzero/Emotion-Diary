/**
 * Phase 31.1 Debt F / D-18: OTD person-slot empty early-return (dual-hide).
 * Source-contract only — no RNTL, no empty ritual UI.
 */

import fs from 'fs';
import path from 'path';

const root = path.join(__dirname, '../../../..');

function readRepoFile(relPath: string): string {
  const abs = path.join(root, relPath);
  expect(fs.existsSync(abs)).toBe(true);
  return fs.readFileSync(abs, 'utf8');
}

describe('OnThisDayPersonSlot empty early-return (D-18 dual-hide)', () => {
  it('child returns null when rows.length === 0', () => {
    const src = readRepoFile('components/onThisDay/OnThisDayPersonSlot.tsx');
    expect(src).toMatch(
      /if\s*\(\s*rows\.length\s*===\s*0\s*\)\s*\{\s*return\s+null/,
    );
    // Quiet absence — no empty-state chrome invented on the slot
    expect(src).not.toMatch(/onThisDay\.empty/);
    expect(src).not.toMatch(/emptyState|EmptyState|empty ritual/i);
  });

  it('parent PersonTimeline still gates OTD mount with otd.length > 0', () => {
    const timeline = readRepoFile(
      'features/personTimeline/PersonTimelineScreen.tsx',
    );
    expect(timeline).toMatch(/otd\.length\s*>\s*0\s*\?/);
    expect(timeline).toMatch(/OnThisDayPersonSlot/);
  });
});
