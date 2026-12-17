/**
 * Wave 0 RED — FLOW-10 / D-08, D-09, D-12, D-13 MoodForm fold + mood contrast.
 * Two describes so 35-03 can green fold vs contrast independently.
 */

import fs from 'fs';
import path from 'path';

const root = path.join(__dirname, '../../../..');

const mood = fs.readFileSync(
  path.join(root, 'components/MoodForm.tsx'),
  'utf8',
);
const moodStyles = fs.readFileSync(
  path.join(root, 'styles/components/MoodForm.styles.ts'),
  'utf8',
);

function styleBlock(source: string, key: string): string {
  const start = source.indexOf(`${key}: {`);
  if (start < 0) return '';
  const end = source.indexOf('\n    },', start);
  if (end < 0) return '';
  return source.slice(start, end);
}

describe('fold hoist', () => {
  it('keeps people + deadline outside triggers-only showAdvanced (D-08 / D-09)', () => {
    // Scan after contentRow so interface prop names (onPeopleToggle etc.) do not win indexOf
    const contentRowAt = mood.indexOf('styles.contentRow');
    expect(contentRowAt).toBeGreaterThan(-1);
    const afterContent = mood.slice(contentRowAt);
    const showAdvancedAt = afterContent.indexOf('{showAdvanced ? (');
    const peopleAt = afterContent.indexOf('sections.people.title');
    const deadlineAt = afterContent.indexOf('sections.deadline.title');
    const triggersAt = afterContent.indexOf('sections.triggers.title');

    expect(showAdvancedAt).toBeGreaterThan(-1);
    expect(peopleAt).toBeGreaterThan(-1);
    expect(deadlineAt).toBeGreaterThan(-1);
    expect(triggersAt).toBeGreaterThan(-1);

    // People + deadline hoist above the fold gate; triggers stay inside
    expect(peopleAt).toBeLessThan(showAdvancedAt);
    expect(deadlineAt).toBeLessThan(showAdvancedAt);
    expect(triggersAt).toBeGreaterThan(showAdvancedAt);
  });

  it('orders people before deadline after contentRow (D-08)', () => {
    const contentRowAt = mood.indexOf('styles.contentRow');
    expect(contentRowAt).toBeGreaterThan(-1);
    const afterContent = mood.slice(contentRowAt);
    const peopleAt = afterContent.indexOf('sections.people.title');
    const deadlineAt = afterContent.indexOf('sections.deadline.title');
    expect(peopleAt).toBeGreaterThan(-1);
    expect(deadlineAt).toBeGreaterThan(-1);
    expect(peopleAt).toBeLessThan(deadlineAt);
  });

  it('renders audioDock after contentRow when the prop is provided (D-14 slot)', () => {
    expect(mood).toMatch(/audioDock/);
    const contentRowAt = mood.indexOf('styles.contentRow');
    const audioDockAt = mood.indexOf('audioDock', contentRowAt);
    expect(audioDockAt).toBeGreaterThan(contentRowAt);
  });

  it('defaults showAdvanced from !compactMode — reject always-true (D-11)', () => {
    expect(mood).toMatch(
      /const\s*\[\s*showAdvanced\s*,\s*setShowAdvanced\s*\]\s*=\s*useState\(\s*!\s*compactMode\s*\)/,
    );
  });
});

describe('mood contrast', () => {
  it('drops moodButton opacity 0.5 wash (D-12)', () => {
    const button = styleBlock(moodStyles, 'moodButton');
    expect(button).not.toMatch(/opacity:\s*0\.5/);
  });

  it('gives unselected moodIconContainer a hairline outline (D-12)', () => {
    const icon = styleBlock(moodStyles, 'moodIconContainer');
    expect(icon).toMatch(/borderWidth:\s*1\b/);
  });

  it('keeps micButton 44 and styles an open/active mic tint path (D-13)', () => {
    const mic = styleBlock(moodStyles, 'micButton');
    expect(mic).toMatch(/width:\s*44\b/);
    expect(mic).toMatch(/height:\s*44\b/);
    expect(moodStyles).toMatch(/micButtonActive\s*:/);
  });
});
