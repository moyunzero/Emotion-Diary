/**
 * Wave 0 RED — AI podcast no resolution-rate inject (EASE-04 / D-07)
 * Podcast prompts/fallbacks must not inject resolveRatePct / 和解占比
 * rate lines. Source-scan podcast.ts + locale; GREEN in 33-03.
 */

import fs from 'fs';
import path from 'path';

const podcastSource = fs.readFileSync(
  path.join(__dirname, '../../../../utils/ai/podcast.ts'),
  'utf8',
);
const zhAiSource = fs.readFileSync(
  path.join(__dirname, '../../../../locales/zh-Hans/ai.json'),
  'utf8',
);
const enAiSource = fs.readFileSync(
  path.join(__dirname, '../../../../locales/en-US/ai.json'),
  'utf8',
);

describe('podcastNoResolutionRate (EASE-04 / D-07)', () => {
  it('podcast.ts does not inject resolveRatePct or rate-tier fallback selection', () => {
    const defaultFn = podcastSource.slice(
      podcastSource.indexOf('const getDefaultPodcast'),
    );
    const generateFn = podcastSource.slice(
      podcastSource.indexOf('export const generateEmotionPodcast'),
    );
    const podcastSlice = `${defaultFn.slice(0, 1200)}\n${generateFn.slice(0, 2200)}`;

    expect(podcastSlice).not.toMatch(/resolveRatePct/);
    expect(podcastSlice).not.toMatch(/rateText|rateHigh|rateMedium|rateLow/);
    expect(podcastSlice).not.toMatch(/fallbacks\.podcast\.rate/);
  });

  it('podcast locale prompts/fallbacks do not lead with resolve-share percent scorecard', () => {
    const zhAi = JSON.parse(zhAiSource) as {
      prompts?: { podcast?: Record<string, string> };
      fallbacks?: { podcast?: Record<string, string> };
    };
    const enAi = JSON.parse(enAiSource) as {
      prompts?: { podcast?: Record<string, string> };
      fallbacks?: { podcast?: Record<string, string> };
    };

    const zhPrompt = zhAi.prompts?.podcast ?? {};
    const zhFallback = zhAi.fallbacks?.podcast ?? {};
    const enPrompt = enAi.prompts?.podcast ?? {};
    const enFallback = enAi.fallbacks?.podcast ?? {};

    const zhBlob = JSON.stringify({ ...zhPrompt, ...zhFallback });
    const enBlob = JSON.stringify({ ...enPrompt, ...enFallback });

    expect(zhBlob).not.toMatch(/resolveRatePct/);
    expect(enBlob).not.toMatch(/resolveRatePct/);
    expect(zhBlob).not.toMatch(/和解占比/);
    expect(enBlob).not.toMatch(
      /Share marked resolved|resolveRate|resolution rate/i,
    );
    expect(zhBlob).not.toMatch(/\{\{rateText\}\}/);
    expect(enBlob).not.toMatch(/\{\{rateText\}\}/);

    // Flat-count keys remain preferred for companion copy
    expect(zhBlob).toMatch(/totalCount/);
    expect(zhBlob).toMatch(/resolvedCount/);
    expect(enBlob).toMatch(/totalCount/);
    expect(enBlob).toMatch(/resolvedCount/);
  });
});
