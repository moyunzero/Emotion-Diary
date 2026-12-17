/**
 * Phase 29 mental-map source contract (MAP-02 / MAP-03 / D-04 / D-05 / D-06 / D-12 / D-13).
 * MAP-03 presentation/icon greens in 29-02; MAP-02 spine-off asserts in 29-03.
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

describe('mentalMapContract MAP-02 spine-off (D-04)', () => {
  it('PersonTimelineScreen has no rose spine column wrappers (D-04)', () => {
    const timeline = readRepoFile(
      'features/personTimeline/PersonTimelineScreen.tsx',
    );
    expect(timeline).not.toMatch(/styles\.spineCol/);
    expect(timeline).not.toMatch(/styles\.spineLine/);
    expect(timeline).not.toMatch(/spineCol/);
  });
});

describe('mentalMapContract MAP-01 Layout A (29-03-T1)', () => {
  it('compact hero minHeight is 168 and pot is 56 (Phase 35 D-05 — supersedes tall MAP-01)', () => {
    const styles = readRepoFile(
      'features/personTimeline/personTimeline.styles.ts',
    );
    expect(styles).toMatch(/minHeight:\s*168\b/);
    expect(styles).not.toMatch(
      /minHeight:\s*Math\.max\(\s*280\s*,\s*Math\.round\(\s*height\s*\*\s*0\.52\s*\)\s*\)/,
    );
    expect(styles).toMatch(/width:\s*56/);
    expect(styles).toMatch(/height:\s*56/);
    expect(styles).not.toMatch(/width:\s*112/);
    expect(styles).not.toMatch(/height:\s*112/);
  });

  it('FlatList listRef + scrollToDiary CTA wired to scrollToOffset (D-02 / G-35-1)', () => {
    const timeline = readRepoFile(
      'features/personTimeline/PersonTimelineScreen.tsx',
    );
    expect(timeline).toMatch(/<FlatList/);
    expect(timeline).not.toMatch(/from\s+["']@shopify\/flash-list["']/);
    expect(timeline).toMatch(/listRef\s*=\s*useRef<\s*FlatListType/);
    expect(timeline).toMatch(/ref=\{listRef\}/);
    expect(timeline).toMatch(/mentalMap\.scrollToDiary/);
    expect(timeline).toMatch(/handleScrollToDiary/);
    // Scent CTA must call scrollToOffset — not decorative
    const scrollToDiaryHandler = timeline.match(
      /const handleScrollToDiary\s*=\s*useCallback\(\s*\(\)\s*=>\s*\{([\s\S]*?)\}\s*,\s*\[\s*\]\s*\)/,
    )?.[1];
    expect(scrollToDiaryHandler).toBeTruthy();
    expect(scrollToDiaryHandler!).toMatch(
      /listRef\.current\?\.scrollToOffset/,
    );
  });

  it('default ListHeader omits metricStrip (Phase 35 D-03 — supersedes MAP-01 strip cells)', () => {
    const timeline = readRepoFile(
      'features/personTimeline/PersonTimelineScreen.tsx',
    );
    expect(timeline).not.toMatch(/styles\.metricStrip/);
    expect(timeline).not.toMatch(/person-timeline-metrics/);
    expect(timeline).not.toMatch(/metrics\.pot/);
  });
});

describe('mentalMapContract MAP-02 scroll restore D-10/D-11 (29-04-T1)', () => {
  it('onScroll stashes contentOffset.y into scrollOffsetYRef', () => {
    const timeline = readRepoFile(
      'features/personTimeline/PersonTimelineScreen.tsx',
    );
    expect(timeline).toMatch(/scrollOffsetYRef\s*=\s*useRef\(\s*0\s*\)/);
    expect(timeline).toMatch(/onScroll=\{handleListScroll\}/);
    const handleListScroll = timeline.match(
      /const handleListScroll\s*=\s*useCallback\(\s*\([\s\S]*?\)\s*=>\s*\{([\s\S]*?)\}\s*,\s*\[\s*\]\s*\)/,
    )?.[1];
    expect(handleListScroll).toBeTruthy();
    expect(handleListScroll!).toMatch(
      /scrollOffsetYRef\.current\s*=\s*e\.nativeEvent\.contentOffset\.y/,
    );
  });

  it('restoreAfterEditorRef arms on edit-open and disarms + scrollToOffset on close (D-10)', () => {
    const timeline = readRepoFile(
      'features/personTimeline/PersonTimelineScreen.tsx',
    );
    // Cold-open starts disarmed (D-11) — flag must init false
    expect(timeline).toMatch(
      /restoreAfterEditorRef\s*=\s*useRef\(\s*false\s*\)/,
    );
    expect(timeline).toMatch(
      /onEditModalVisibleChange=\{handleEditModalVisibleChange\}/,
    );

    const handler = timeline.match(
      /const handleEditModalVisibleChange\s*=\s*useCallback\(\s*\(visible:\s*boolean\)\s*=>\s*\{([\s\S]*?)\}\s*,\s*\[\s*\]\s*\)/,
    )?.[1];
    expect(handler).toBeTruthy();
    const body = handler!;

    // Arm on open
    expect(body).toMatch(
      /if\s*\(\s*visible\s*\)\s*\{[\s\S]*?restoreAfterEditorRef\.current\s*=\s*true/,
    );

    // Disarm gate before restore — cold-open never restores without arm
    expect(body).toMatch(
      /if\s*\(\s*!\s*restoreAfterEditorRef\.current\s*\)\s*return/,
    );
    expect(body).toMatch(/restoreAfterEditorRef\.current\s*=\s*false/);

    // Close path restores stashed offset (animated: false for continuity)
    expect(body).toMatch(/scrollOffsetYRef\.current/);
    // D-17: rAF before scrollToOffset so FlashList layout settles after editor close
    expect(body).toContain('requestAnimationFrame');
    expect(body).toMatch(
      /requestAnimationFrame\(\s*\(\s*\)\s*=>\s*\{[\s\S]*?scrollToOffset/,
    );
    // D-17: clamp offset; animated false for continuity
    expect(body).toContain('Math.max(0, offset)');
    expect(body).toMatch(
      /listRef\.current\?\.scrollToOffset\(\s*\{[\s\S]*?offset:\s*Math\.max\(\s*0\s*,\s*offset\s*\)[\s\S]*?animated:\s*false/,
    );
  });

  it('cold-open path does not auto-restore without arm (D-11)', () => {
    const timeline = readRepoFile(
      'features/personTimeline/PersonTimelineScreen.tsx',
    );
    // Flag starts false; no mount effect that scrollToOffset-restores unconditionally
    expect(timeline).toMatch(
      /restoreAfterEditorRef\s*=\s*useRef\(\s*false\s*\)/,
    );
    const mountEffects = [
      ...timeline.matchAll(
        /useEffect\(\s*\(\)\s*=>\s*\{([\s\S]*?)\}\s*,\s*\[[^\]]*\]\s*\)/g,
      ),
    ].map((m) => m[1]);
    for (const effectBody of mountEffects) {
      expect(effectBody).not.toMatch(/scrollToOffset/);
      expect(effectBody).not.toMatch(/restoreAfterEditorRef/);
    }
    // Close path must early-return when not armed (already asserted above; keep explicit)
    expect(timeline).toMatch(
      /if\s*\(\s*!\s*restoreAfterEditorRef\.current\s*\)\s*return/,
    );
  });
});
