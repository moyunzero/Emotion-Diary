/**
 * Wave 0 RED — FLOW-07 / D-01..D-06 Dashboard calm identity.
 * Slice AppScreenShell JSX → FlatList JSX (not whole-file indexOf: WeatherStation
 * is declared in renderListHeader above the return, so file order looks calm while
 * the sticky filter still sits above the weather).
 * GREEN in 34-02. Filter change scrolls to top (no key=filter remount jump).
 * G-35-1: list host is FlatList (FlashList absolute recycle mid-scroll vanish).
 */

import fs from 'fs';
import path from 'path';

const dash = fs.readFileSync(
  path.join(__dirname, '../../../../components/Dashboard.tsx'),
  'utf8',
);

/**
 * JSX open → JSX open. Bare `indexOf('FlatList')` can hit the type import;
 * the list anchor must be the `<FlatList` that follows `<AppScreenShell`.
 */
function calmSlice(source: string): string {
  const shell = source.indexOf('<AppScreenShell');
  const list = shell < 0 ? -1 : source.indexOf('<FlatList', shell);
  if (shell < 0 || list < shell) return '';
  return source.slice(shell, list);
}

describe('psychLayoutContract — FLOW-07 / D-01..D-06', () => {
  it('places WeatherStation before dashboard-filter in the AppScreenShell→FlatList slice', () => {
    const slice = calmSlice(dash);
    const weatherIdx = slice.indexOf('<WeatherStation');
    const filterIdx = slice.indexOf('testID="dashboard-filter"');
    expect(weatherIdx).toBeGreaterThan(-1);
    expect(filterIdx).toBeGreaterThan(weatherIdx);
  });

  it('defaults the segment filter to all', () => {
    expect(dash).toMatch(/useState<DashboardFilter>\("all"\)|useState\("all"\)/);
  });

  it('keeps RevisitBanner out of the calm column and off the weather list-header pair', () => {
    const slice = calmSlice(dash);
    expect(slice).not.toMatch(/<RevisitBanner/);

    const bannerAt = dash.indexOf('<RevisitBanner');
    const weatherAt = dash.indexOf('<WeatherStation');
    const screenReturn = dash.lastIndexOf('return (');
    const sharePreReturnHeader =
      bannerAt >= 0 &&
      weatherAt >= 0 &&
      screenReturn > 0 &&
      bannerAt < screenReturn &&
      weatherAt < screenReturn;
    // D-06: banner stays on the scrolling header; weather leaves that pair for the calm column.
    expect(sharePreReturnHeader).toBe(false);
  });

  it('omits FlatList ListHeader when revisit banner is hidden (empty CompatView gap)', () => {
    expect(dash).toMatch(/useRevisitBannerVisibility\(entries\)/);
    expect(dash).toMatch(
      /ListHeaderComponent=\{\s*showRevisitBanner\s*\?\s*\([\s\S]*?<RevisitBanner[\s\S]*?\)\s*:\s*null\s*\}/,
    );
  });

  it('uses FlatList host with removeClippedSubviews off (G-35-1)', () => {
    expect(dash).toMatch(/<FlatList/);
    expect(dash).not.toMatch(/from\s+["']@shopify\/flash-list["']/);
    expect(dash).toMatch(/removeClippedSubviews=\{false\}/);
  });

  it('resets list to top on filter change without key={filter} remount', () => {
    expect(dash).not.toMatch(/<FlatList[^>]*key=\{filter\}/);
    expect(dash).toMatch(
      /scrollToOffset\(\{\s*offset:\s*0\s*,\s*animated:\s*false\s*\}\)/,
    );
  });
});
