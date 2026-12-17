/**
 * Wave 0 RED — FLOW-07 / D-01..D-06 Dashboard calm identity.
 * Slice AppScreenShell JSX → FlashList JSX (not whole-file indexOf: WeatherStation
 * is declared in renderListHeader above the return, so file order looks calm while
 * the sticky filter still sits above the weather).
 * GREEN in 34-02. key={filter} remount is a HEAD guard.
 */

import fs from 'fs';
import path from 'path';

const dash = fs.readFileSync(
  path.join(__dirname, '../../../../components/Dashboard.tsx'),
  'utf8',
);

/**
 * JSX open → JSX open. Bare `indexOf('FlashList')` hits the import.
 * `useRef<FlashListRef>` also contains `<FlashList` and sits above the return,
 * so the list anchor must be the `<FlashList` that follows `<AppScreenShell`.
 */
function calmSlice(source: string): string {
  const shell = source.indexOf('<AppScreenShell');
  const list = shell < 0 ? -1 : source.indexOf('<FlashList', shell);
  if (shell < 0 || list < shell) return '';
  return source.slice(shell, list);
}

describe('psychLayoutContract — FLOW-07 / D-01..D-06', () => {
  it('places WeatherStation before dashboard-filter in the AppScreenShell→FlashList slice', () => {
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

  it('keeps FlashList key={filter} remount', () => {
    expect(dash).toMatch(/<FlashList[\s\S]*?key=\{filter\}/);
  });
});
