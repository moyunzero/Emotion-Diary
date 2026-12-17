/**
 * Relationship garden: no hard 5-pot cap; 2-col uses flex-start (odd last left).
 */

import fs from 'fs';
import path from 'path';

const root = path.join(__dirname, '../../../..');
const gardenSource = fs.readFileSync(
  path.join(root, 'components/Insights/RelationshipGarden.tsx'),
  'utf8',
);

describe('relationshipGardenCapContract', () => {
  it('does not hard-cap pots with .slice(0, 5)', () => {
    expect(gardenSource).not.toMatch(/\.slice\(\s*0\s*,\s*5\s*\)/);
  });

  it('uses flex-start + columnGap so odd last pot is not space-between hollow', () => {
    expect(gardenSource).toMatch(/justifyContent:\s*['"]flex-start['"]/);
    expect(gardenSource).toMatch(/columnGap:/);
    expect(gardenSource).not.toMatch(
      /potsContainer:\s*\{[^}]*justifyContent:\s*['"]space-between['"]/,
    );
  });
});
