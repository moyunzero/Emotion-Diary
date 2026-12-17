/**
 * Wave 0 RED — FLOW-08 / D-07, D-09 garden pot hierarchy + care旁白.
 * Two describes so 34-03 can green pot vs care independently.
 * GREEN in 34-03. numberOfLines and care digit color are HEAD guards.
 */

import fs from 'fs';
import path from 'path';

const garden = fs.readFileSync(
  path.join(__dirname, '../../../../components/Insights/RelationshipGarden.tsx'),
  'utf8',
);
const careLine = fs.readFileSync(
  path.join(__dirname, '../../../../components/Insights/CareCountLine.tsx'),
  'utf8',
);
const zh = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, '../../../../locales/zh-Hans/insights.json'),
    'utf8',
  ),
) as { care: { weekCount: string } };
const en = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, '../../../../locales/en-US/insights.json'),
    'utf8',
  ),
) as { care: { weekCount: string } };

function styleBlock(source: string, key: string): string {
  const start = source.indexOf(`${key}: {`);
  if (start < 0) return '';
  const end = source.indexOf('\n        },', start);
  if (end < 0) return '';
  return source.slice(start, end);
}

describe('pot hierarchy', () => {
  it('uses a 40 wash, 17/600 name, 400 badge, and 18 stage icon', () => {
    const pot = styleBlock(garden, 'pot');
    expect(pot).toMatch(/width:\s*40\b/);
    expect(pot).toMatch(/height:\s*40\b/);
    expect(pot).not.toMatch(/width:\s*56\b/);

    const name = styleBlock(garden, 'personName');
    expect(name).toMatch(
      /fontSize:\s*(?:DESIGN_TOKENS\.fontSize\.(?:lg|subtitle)|fontSize\.(?:lg|subtitle)|17)\b/,
    );
    expect(name).toMatch(
      /fontWeight:\s*(?:['"]600['"]|600|FONT_WEIGHT\.semibold)\b/,
    );

    const status = styleBlock(garden, 'statusText');
    expect(status).toMatch(
      /fontWeight:\s*(?:['"]400['"]|400|FONT_WEIGHT\.normal)\b/,
    );

    const iconOpen = garden.indexOf('<Icon');
    expect(iconOpen).toBeGreaterThan(-1);
    const iconTag = garden.slice(iconOpen, garden.indexOf('>', iconOpen));
    expect(iconTag).toMatch(/size=\{18\}/);
  });

  it('keeps the person name on one line and has no pot health meter', () => {
    const nameAt = garden.indexOf('styles.personName');
    expect(nameAt).toBeGreaterThan(-1);
    expect(garden.slice(nameAt, nameAt + 80)).toMatch(/numberOfLines=\{1\}/);
    expect(garden).not.toMatch(
      /<ProgressBar\b|<Progress\b|healthBar\s*[:=]|potHealth\s*[:=]/,
    );
  });
});

describe('care narrative', () => {
  it('locks care.weekCount旁白 ZH/EN', () => {
    expect(zh.care.weekCount).toBe('这周，陪这些关系写下了 {{n}} 笔');
    expect(en.care.weekCount).toBe(
      'Wrote {{n}} notes with these relationships this week',
    );
  });

  it('keeps the care digit on colors.text.primary', () => {
    expect(careLine).toMatch(/colors\.text\.primary/);
  });
});
