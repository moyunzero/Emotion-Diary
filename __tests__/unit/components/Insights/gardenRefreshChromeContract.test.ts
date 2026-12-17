/**
 * Wave 0 RED — ECHO-07 / D-10..D-13 garden RefreshControl chrome.
 * Split describes so 36-04 can green layout/tint before onRefresh (D-12).
 * GREEN in 36-04.
 */

import fs from 'fs';
import path from 'path';

const insightsSource = fs.readFileSync(
  path.join(__dirname, '../../../../components/Insights/index.tsx'),
  'utf8',
);

describe('ECHO-07 garden layout and RefreshControl tint', () => {
  it('wires RefreshControl on a ScrollView (D-10 D-13)', () => {
    expect(insightsSource).toMatch(/\bRefreshControl\b/);
    expect(insightsSource).toMatch(/refreshControl\s*=/);
    expect(insightsSource).toMatch(/<ScrollView[\s\S]{0,400}refreshControl\s*=/);
  });

  it('binds tintColor and Android colors to refreshTint (D-13)', () => {
    expect(insightsSource).toMatch(
      /tintColor\s*=\s*\{\s*colors\.refreshTint\s*\}/,
    );
    expect(insightsSource).toMatch(
      /colors\s*=\s*\{\s*\[\s*colors\.refreshTint\s*\]\s*\}/,
    );
  });

  it('does not use system-blue hex in Insights refresh path (D-13)', () => {
    expect(insightsSource).not.toMatch(/#007AFF/i);
    expect(insightsSource).not.toMatch(/#0A84FF/i);
  });

  it('keeps GardenHeader fixed outside the refreshing ScrollView (D-11)', () => {
    const headerAt = insightsSource.search(/<GardenHeader[\s>]/);
    expect(headerAt).toBeGreaterThanOrEqual(0);

    const refreshScrollMatch = insightsSource.match(
      /<ScrollView[\s\S]{0,500}refreshControl\s*=/,
    );
    expect(refreshScrollMatch).not.toBeNull();
    const scrollAt = insightsSource.indexOf(refreshScrollMatch![0]);
    expect(scrollAt).toBeGreaterThanOrEqual(0);

    // Fixed sibling: GardenHeader opens before the ScrollView that owns refreshControl
    expect(headerAt).toBeLessThan(scrollAt);

    // GardenHeader must not sit inside that refreshing ScrollView body
    const afterScrollOpen = insightsSource.slice(scrollAt);
    const scrollCloseRel = afterScrollOpen.search(/<\/ScrollView\s*>/);
    expect(scrollCloseRel).toBeGreaterThanOrEqual(0);
    const scrollBody = afterScrollOpen.slice(0, scrollCloseRel);
    expect(scrollBody).not.toMatch(/<GardenHeader[\s>]/);
  });
});

describe('ECHO-07 garden onRefresh signed-in and guest', () => {
  it('signed-in refresh references syncFromCloud; guest remounts locally (D-12)', () => {
    expect(insightsSource).toMatch(/\bsyncFromCloud\b/);
    expect(insightsSource).toMatch(
      /gardenRefreshKey|setGardenRefreshKey|remount/,
    );
    // Guest path must not treat cloud sync as the sole refresh mechanism
    expect(insightsSource).toMatch(
      /userId[\s\S]{0,240}syncFromCloud|syncFromCloud[\s\S]{0,240}userId/,
    );
  });
});
