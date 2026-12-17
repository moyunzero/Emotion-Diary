/**
 * EntryCard FlashList 2 rounded-clip recycle contract (G-35-1 / FLOW-09)
 * Source-scan (echoStripContract pattern); no RN StyleSheet import in this suite.
 */

import fs from 'fs';
import path from 'path';

const entryCardSource = fs.readFileSync(
  path.join(__dirname, '../../../../components/EntryCard/EntryCard.tsx'),
  'utf8',
);
const entryCardStylesSource = fs.readFileSync(
  path.join(__dirname, '../../../../styles/components/EntryCard.styles.ts'),
  'utf8',
);
const clipSafeSource = fs.readFileSync(
  path.join(__dirname, '../../../../components/EntryCard/ClipSafeSwipeRow.tsx'),
  'utf8',
);
const dashboardSource = fs.readFileSync(
  path.join(__dirname, '../../../../components/Dashboard.tsx'),
  'utf8',
);
const personTimelineSource = fs.readFileSync(
  path.join(
    __dirname,
    '../../../../features/personTimeline/PersonTimelineScreen.tsx',
  ),
  'utf8',
);

function styleBlock(source: string, name: string): string | null {
  const re = new RegExp(`${name}\\s*:\\s*\\{`);
  const m = re.exec(source);
  if (!m || m.index == null) return null;
  const start = source.indexOf('{', m.index);
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    const c = source[i];
    if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  return null;
}

describe('flashListClipContract — chrome vs content split (G-35-1)', () => {
  it('containerChrome has left-square + right-xl radii; styles.container does NOT', () => {
    const chrome = styleBlock(entryCardStylesSource, 'containerChrome');
    const container = styleBlock(entryCardStylesSource, 'container');
    expect(chrome).not.toBeNull();
    expect(container).not.toBeNull();
    expect(chrome!).toMatch(/borderTopLeftRadius\s*:\s*0/);
    expect(chrome!).toMatch(/borderBottomLeftRadius\s*:\s*0/);
    expect(chrome!).toMatch(/borderTopRightRadius\s*:\s*DESIGN_TOKENS\.borderRadius\.xl/);
    expect(chrome!).toMatch(
      /borderBottomRightRadius\s*:\s*DESIGN_TOKENS\.borderRadius\.xl/,
    );
    expect(container!).not.toMatch(/borderRadius\s*:/);
    expect(container!).not.toMatch(/overflow\s*:\s*['"]hidden['"]/);
    expect(container!).toMatch(/overflow\s*:\s*['"]visible['"]/);
  });

  it('ACTIVE path uses ClipSafeSwipeRow — not RNGH ReanimatedSwipeable', () => {
    expect(entryCardSource).toMatch(/ClipSafeSwipeRow/);
    expect(entryCardSource).not.toMatch(
      /from\s+['"]react-native-gesture-handler\/ReanimatedSwipeable['"]/,
    );
    expect(entryCardSource).toMatch(/styles\.containerChrome/);
  });
});

describe('flashListClipContract — ClipSafeSwipeRow never hides overflow (G-35-1)', () => {
  it('host styles omit overflow hidden', () => {
    expect(clipSafeSource).not.toMatch(/overflow\s*:\s*['"]hidden['"]/);
    expect(clipSafeSource).toMatch(/overflow\s*:\s*['"]visible['"]/);
  });
});

describe('flashListClipContract — weatherStrip full-height on square left', () => {
  it('weatherStrip is top/bottom 0 (flush with left-square chrome)', () => {
    const block = styleBlock(entryCardStylesSource, 'weatherStrip');
    expect(block).not.toBeNull();
    expect(block!).toMatch(/top:\s*0/);
    expect(block!).toMatch(/bottom:\s*0/);
  });
});

describe('flashListClipContract — list hosts (G-35-1)', () => {
  it('Dashboard uses FlatList with removeClippedSubviews off', () => {
    expect(dashboardSource).toMatch(/<FlatList/);
    expect(dashboardSource).not.toMatch(/from\s+["']@shopify\/flash-list["']/);
    expect(dashboardSource).toMatch(/removeClippedSubviews=\{false\}/);
  });

  it('PersonTimeline uses FlatList with removeClippedSubviews off', () => {
    expect(personTimelineSource).toMatch(/<FlatList/);
    expect(personTimelineSource).not.toMatch(
      /from\s+["']@shopify\/flash-list["']/,
    );
    expect(personTimelineSource).toMatch(/removeClippedSubviews=\{false\}/);
  });
});
