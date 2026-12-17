/**
 * Wave 0 RED — ECHO-06 / D-06..D-09 soft-delete collapse-before-confirm.
 * GREEN in 36-03 when handleDelete collapses before confirmAlert.
 */

import fs from 'fs';
import path from 'path';

const entryCardSource = fs.readFileSync(
  path.join(__dirname, '../../../../components/EntryCard/EntryCard.tsx'),
  'utf8',
);

/** Extract `const handleDelete = () => { ... };` body (outer arrow, not handleDeleteAsh). */
function extractHandleDeleteBody(source: string): string {
  const marker = 'const handleDelete = ';
  const start = source.indexOf(marker);
  if (start < 0) return '';
  const braceOpen = source.indexOf('{', start);
  if (braceOpen < 0) return '';
  let depth = 0;
  for (let i = braceOpen; i < source.length; i++) {
    const ch = source[i];
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        return source.slice(braceOpen, i + 1);
      }
    }
  }
  return '';
}

describe('softDeleteCollapseContract — collapse before confirm (ECHO-06 / D-06..D-09)', () => {
  const handleDeleteBody = extractHandleDeleteBody(entryCardSource);

  it('extracts a non-empty handleDelete body', () => {
    expect(handleDeleteBody.length).toBeGreaterThan(40);
    expect(handleDeleteBody).toMatch(/confirmAlert\s*\(/);
  });

  it('calls setIsExpanded(false) before confirmAlert in handleDelete (D-06 D-09)', () => {
    const collapseAt = handleDeleteBody.indexOf('setIsExpanded(false)');
    const confirmAt = handleDeleteBody.indexOf('confirmAlert(');
    expect(collapseAt).toBeGreaterThanOrEqual(0);
    expect(confirmAt).toBeGreaterThanOrEqual(0);
    expect(collapseAt).toBeLessThan(confirmAt);
  });

  it('does not restore expand after if (!confirmed) cancel (D-08)', () => {
    const cancelAt = handleDeleteBody.search(/if\s*\(\s*!confirmed\s*\)/);
    expect(cancelAt).toBeGreaterThanOrEqual(0);
    const afterCancel = handleDeleteBody.slice(cancelAt);
    expect(afterCancel).not.toMatch(/setIsExpanded\s*\(\s*true\s*\)/);
  });

  it('routes More⋯ / ActionSheet delete through handleDelete (D-07)', () => {
    const viaButtonIndex =
      /buttonIndex\s*===\s*2\s*\)\s*handleDelete\s*\(/.test(entryCardSource);
    const viaOnPress = /onPress:\s*handleDelete\b/.test(entryCardSource);
    expect(viaButtonIndex || viaOnPress).toBe(true);
  });
});
