/**
 * Wave 0 RED — COLOR-02 / D-02..D-05 week weather color contract.
 * Week cells: date + weather-strip icon only; no garden-stage status copy;
 * no mood-pink today fill; weather hues (not mood.icon) for icon chrome.
 * GREEN in 32-02. Additive — emptyWeekDay.test.ts untouched.
 */

import fs from 'fs';
import path from 'path';

const weeklySource = fs.readFileSync(
  path.join(
    __dirname,
    '../../../../components/Insights/WeeklyMoodWeather.tsx',
  ),
  'utf8',
);

describe('weekWeatherColorContract — COLOR-02 / D-02..D-05', () => {
  it('does not call getMoodFlowerStatus at the week-cell render site', () => {
    // D-02/D-03: recorded days show weekday + weather icon only — no 晴/微开 stage copy
    expect(weeklySource).not.toMatch(/getMoodFlowerStatus\s*\(/);
  });

  it('drives icon chrome from weatherStrip / colors.weather (not mood.icon)', () => {
    // D-04: weather hues for week icons
    const usesWeatherChrome =
      /moodLevelToWeatherStripKey/.test(weeklySource) ||
      /colors\.weather\b/.test(weeklySource) ||
      /weatherStrip/.test(weeklySource);
    expect(usesWeatherChrome).toBe(true);
    expect(weeklySource).not.toMatch(/colors\.mood\.icon/);
  });

  it('does not fill today/cell from colors.mood.level1', () => {
    // D-05: no mood-pink today fill on week cells
    expect(weeklySource).not.toMatch(/colors\.mood\.level1/);
  });
});
