/**
 * Phase 32 SPACE-01/02 — four-path main spacing contract (Dashboard / Garden /
 * PersonTimeline / Write). Locks PLAN 32-04 automated rg gates into Jest so
 * pageX gutters and off-ladder snaps cannot regress without a failing suite.
 */

import fs from 'fs';
import path from 'path';

const root = path.join(__dirname, '../../..');

const dashboardStyles = fs.readFileSync(
  path.join(root, 'styles/components/Dashboard.styles.ts'),
  'utf8',
);
const gardenSource = fs.readFileSync(
  path.join(root, 'components/Insights/RelationshipGarden.tsx'),
  'utf8',
);
const personTimelineStyles = fs.readFileSync(
  path.join(root, 'features/personTimeline/personTimeline.styles.ts'),
  'utf8',
);
const moodFormStyles = fs.readFileSync(
  path.join(root, 'styles/components/MoodForm.styles.ts'),
  'utf8',
);

describe('mainPathSpacingContract — SPACE-01/02 four-path gutters', () => {
  it('Dashboard list gutter is not DESIGN_TOKENS.spacing.sm page inset', () => {
    // 32-04-T1: flashListContent / list must use pageX / m.padding.horizontal
    expect(dashboardStyles).not.toMatch(
      /paddingHorizontal:\s*DESIGN_TOKENS\.spacing\.sm\b/,
    );
    const flashListUsesPageGutter =
      /flashListContent:\s*\{[^}]*paddingHorizontal:\s*m\.padding\.horizontal/.test(
        dashboardStyles,
      ) ||
      /flashListContent:\s*\{[^}]*paddingHorizontal:\s*DESIGN_TOKENS\.spacing\.pageX/.test(
        dashboardStyles,
      );
    expect(flashListUsesPageGutter).toBe(true);
  });

  it('Garden pot/name/badge margins are not off-ladder 6 or 3', () => {
    // 32-04-T1: marginBottom 6|3 snapped to sm/xs
    expect(gardenSource).not.toMatch(/marginBottom:\s*6\b/);
    expect(gardenSource).not.toMatch(/marginBottom:\s*3\b/);
  });

  it('PersonTimeline page gutters use DESIGN_TOKENS.spacing.pageX', () => {
    // 32-04-T2: pageX count >= 1
    const pageXMatches = personTimelineStyles.match(
      /DESIGN_TOKENS\.spacing\.pageX/g,
    );
    expect((pageXMatches ?? []).length).toBeGreaterThanOrEqual(1);
  });

  it('MoodForm has no off-ladder paddingVertical: 10', () => {
    // 32-04-T2: paddingVertical 10 → sm
    expect(moodFormStyles).not.toMatch(/paddingVertical:\s*10\b/);
  });
});
