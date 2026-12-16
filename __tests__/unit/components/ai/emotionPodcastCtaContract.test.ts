/**
 * Wave 0 RED — COLOR-03 / D-09 EmotionPodcast review-generate CTA contract.
 * Period selection must not be a solid colors.primary fill beside generate;
 * generate remains the single solid brand CTA.
 * GREEN in 32-03.
 */

import fs from 'fs';
import path from 'path';

const podcastSource = fs.readFileSync(
  path.join(__dirname, '../../../../components/ai/EmotionPodcast.tsx'),
  'utf8',
);

describe('emotionPodcastCtaContract — COLOR-03 / D-09', () => {
  it('period selected style is not a solid colors.primary background fill', () => {
    // Reject HEAD periodButtonActive: { backgroundColor: colors.primary }
    const periodSolidPrimary =
      /periodButtonActive[\s\S]{0,200}backgroundColor:\s*colors\.primary\b/.test(
        podcastSource,
      ) ||
      /selectedPeriod[\s\S]{0,120}backgroundColor:\s*colors\.primary\b/.test(
        podcastSource,
      );
    expect(periodSolidPrimary).toBe(false);
  });

  it('generate remains a single solid brand/primaryDark fill path', () => {
    // Single solid generate — primaryDark or AppButton primary
    const hasSolidGenerate =
      /generateButton:\s*\{[^}]*backgroundColor:\s*colors\.(primaryDark|brand|primary)\b/.test(
        podcastSource,
      ) || /AppButton/.test(podcastSource);
    expect(hasSolidGenerate).toBe(true);
  });
});
