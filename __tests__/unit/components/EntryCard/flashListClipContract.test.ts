/**
 * EntryCard FlashList 2 rounded-clip recycle contract (G-35-1 / FLOW-09)
 * Source-scan (echoStripContract pattern); no RN StyleSheet import in this suite.
 *
 * FlashList 2 absolute recycle + overflow:hidden + borderRadius on cell descendants
 * leaves a stale clipPath mid-scroll (header remnant, body gone, layout slot remains).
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

/** Extract a StyleSheet key block `name: { ... }` (brace-balanced). */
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

describe('flashListClipContract — container no rounded parent clip (G-35-1)', () => {
  it('styles.container keeps borderRadius and does NOT set overflow hidden', () => {
    const block = styleBlock(entryCardStylesSource, 'container');
    expect(block).not.toBeNull();
    expect(block!).toMatch(/borderRadius/);
    expect(block!).not.toMatch(/overflow\s*:\s*['"]hidden['"]/);
  });
});

describe('flashListClipContract — weatherStrip left-corner radii (G-35-1)', () => {
  it('weatherStrip declares borderTopLeftRadius and borderBottomLeftRadius', () => {
    const block = styleBlock(entryCardStylesSource, 'weatherStrip');
    expect(block).not.toBeNull();
    expect(block!).toMatch(/borderTopLeftRadius/);
    expect(block!).toMatch(/borderBottomLeftRadius/);
  });
});

describe('flashListClipContract — ACTIVE Swipeable overflow visible (G-35-1)', () => {
  it('ACTIVE ReanimatedSwipeable receives containerStyle with overflow visible', () => {
    expect(entryCardSource).toMatch(
      /ReanimatedSwipeable[\s\S]{0,400}containerStyle\s*=\s*\{\{[\s\S]*?overflow\s*:\s*['"]visible['"]/,
    );
  });
});
