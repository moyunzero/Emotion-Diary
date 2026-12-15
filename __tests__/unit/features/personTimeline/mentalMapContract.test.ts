/**
 * Phase 29 mental-map source contract (MAP-02 / MAP-03 / D-04 / D-05 / D-06 / D-12 / D-13).
 * MAP-03 presentation/icon greens in 29-02; MAP-02 spine-off deferred to 29-03.
 */

import fs from 'fs';
import path from 'path';

const root = path.join(__dirname, '../../../..');

function readRepoFile(relPath: string): string {
  const abs = path.join(root, relPath);
  expect(fs.existsSync(abs)).toBe(true);
  return fs.readFileSync(abs, 'utf8');
}

describe('mentalMapContract MAP-03 (shared presentation / wilt)', () => {
  it('RelationshipGarden and PersonTimelineScreen both use getGardenPresentationView (D-13 / MAP-03)', () => {
    const garden = readRepoFile('components/Insights/RelationshipGarden.tsx');
    const timeline = readRepoFile(
      'features/personTimeline/PersonTimelineScreen.tsx',
    );
    expect(garden).toMatch(/getGardenPresentationView/);
    expect(timeline).toMatch(/getGardenPresentationView/);
  });

  it('PRESENTATION_ICONS wilt uses WheatOff plant glyph — not CloudOff / Droplets (D-12)', () => {
    const utils = readRepoFile('components/Insights/utils.tsx');
    // Wilt must be plant-coherent WheatOff (Phase 29), not offline CloudOff
    expect(utils).toMatch(/wilt:\s*WheatOff/);
    expect(utils).not.toMatch(/wilt:\s*CloudOff/);
    // Stage / presentation icon map must not use Droplets (watering banned)
    const iconsBlock = utils.match(
      /PRESENTATION_ICONS[\s\S]*?};/,
    )?.[0] ?? '';
    expect(iconsBlock).toMatch(/WheatOff/);
    expect(iconsBlock).not.toMatch(/Droplets/);
    expect(iconsBlock).not.toMatch(/CloudOff/);
  });
});

describe('mentalMapContract MAP-02 (list path / empty)', () => {
  it('PersonTimelineScreen still uses EntryCard; EntryCard hosts EditEntryModal (D-05 / MAP-02)', () => {
    const timeline = readRepoFile(
      'features/personTimeline/PersonTimelineScreen.tsx',
    );
    const entryCard = readRepoFile('components/EntryCard/EntryCard.tsx');
    expect(timeline).toMatch(/EntryCard/);
    expect(entryCard).toMatch(/EditEntryModal/);
  });

  it('empty branch still gates on timeline.length === 0 without mental-map hero (D-06)', () => {
    const timeline = readRepoFile(
      'features/personTimeline/PersonTimelineScreen.tsx',
    );
    expect(timeline).toMatch(/timeline\.length\s*===\s*0/);
    expect(timeline).toMatch(/person-timeline-empty/);
  });
});

// TODO(29-03): un-skip when Layout A removes rose spine column wrappers (D-04 / MAP-02)
describe.skip('mentalMapContract MAP-02 spine-off (deferred to 29-03)', () => {
  it('PersonTimelineScreen has no rose spine column wrappers (D-04)', () => {
    const timeline = readRepoFile(
      'features/personTimeline/PersonTimelineScreen.tsx',
    );
    expect(timeline).not.toMatch(/styles\.spineCol/);
    expect(timeline).not.toMatch(/styles\.spineLine/);
    expect(timeline).not.toMatch(/spineCol/);
  });
});
