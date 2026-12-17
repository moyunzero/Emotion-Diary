/**
 * Wave 0 RED — FLOW-09 / D-01..D-07 PersonTimeline observational hierarchy.
 * GREEN in 35-02. Scroll CTA + Layout A guards stay true at HEAD and after GREEN.
 */

import fs from 'fs';
import path from 'path';

const root = path.join(__dirname, '../../../..');

function readRepoFile(relPath: string): string {
  const abs = path.join(root, relPath);
  expect(fs.existsSync(abs)).toBe(true);
  return fs.readFileSync(abs, 'utf8');
}

/** StyleSheet keys in createPersonTimelineStyles use 4-space indent. */
function styleBlock(source: string, key: string): string {
  const start = source.indexOf(`${key}: {`);
  if (start < 0) return '';
  const end = source.indexOf('\n    },', start);
  if (end < 0) return '';
  return source.slice(start, end);
}

const screen = readRepoFile(
  'features/personTimeline/PersonTimelineScreen.tsx',
);
const styles = readRepoFile(
  'features/personTimeline/personTimeline.styles.ts',
);

describe('personTimelinePsychLayoutContract — FLOW-09 / D-01..D-07', () => {
  it('removes temperature pill testID from ListHeader (D-02)', () => {
    expect(screen).not.toMatch(/person-timeline-temperature/);
  });

  it('omits metricStrip / person-timeline-metrics from default ListHeader (D-03)', () => {
    expect(screen).not.toMatch(/styles\.metricStrip/);
    expect(screen).not.toMatch(/person-timeline-metrics/);
  });

  it('promotes mentalMapSummary to lead ink 600 + primary (D-01)', () => {
    const summary = styleBlock(styles, 'mentalMapSummary');
    expect(summary).toMatch(
      /fontWeight:\s*(?:['"]600['"]|600|FONT_WEIGHT\.semibold)\b/,
    );
    expect(summary).toMatch(/color:\s*TEXT\b/);
    expect(summary).not.toMatch(/TEXT_SECONDARY/);
    expect(summary).not.toMatch(
      /fontWeight:\s*(?:['"]400['"]|400|FONT_WEIGHT\.normal)\b/,
    );
  });

  it('compacts hero to minHeight 168 without 0.52 floor; pot 56 / borderWidth 2 (D-05)', () => {
    const hero = styleBlock(styles, 'hero');
    expect(hero).toMatch(/minHeight:\s*168\b/);
    expect(hero).not.toMatch(/0\.52/);
    expect(hero).not.toMatch(/Math\.max\(\s*280/);

    const pot = styleBlock(styles, 'pot');
    expect(pot).toMatch(/width:\s*56\b/);
    expect(pot).toMatch(/height:\s*56\b/);
    expect(pot).toMatch(/borderWidth:\s*2\b/);
    expect(pot).not.toMatch(/width:\s*112\b/);
    expect(pot).not.toMatch(/height:\s*112\b/);
  });

  it('keeps scroll-to-diary CTA + FlashList ListHeader wiring (D-06)', () => {
    expect(screen).toMatch(/testID="person-timeline-scroll-to-diary"/);
    expect(screen).toMatch(/ListHeaderComponent=\{listHeader\}/);
  });

  it('keeps Layout A — no sticky person-hero indices (D-07)', () => {
    expect(screen).not.toMatch(/stickyHeaderIndices/);
  });

  it('compacts personName to 20 / 600 when styleBlock is present', () => {
    const name = styleBlock(styles, 'personName');
    expect(name).toMatch(/fontSize:\s*20\b/);
    expect(name).toMatch(
      /fontWeight:\s*(?:['"]600['"]|600|FONT_WEIGHT\.semibold)\b/,
    );
  });
});
