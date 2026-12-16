/**
 * Wave 0 RED — EmotionReleaseArchive no release-rate % pill (EASE-04 / D-05)
 * Source-scan: archive must keep burnedCount path and drop release-rate UI.
 * GREEN when 33-03 removes the rate pill.
 */

import fs from 'fs';
import path from 'path';

const archiveSource = fs.readFileSync(
  path.join(
    __dirname,
    '../../../../components/Insights/EmotionReleaseArchive.tsx',
  ),
  'utf8',
);

describe('releaseArchiveNoRatePill (EASE-04 / D-05)', () => {
  it('does not bind release-rate metrics locale or percent display on releaseData', () => {
    expect(archiveSource).not.toMatch(/releaseArchive\.metrics\.releaseRate/);
    expect(archiveSource).not.toMatch(/releaseData\.releaseRate/);
    expect(archiveSource).not.toMatch(/releaseRate\s*%|releaseRate\}%/);
  });

  it('still exposes burnedCount / burned metrics path', () => {
    expect(archiveSource).toMatch(/burnedCount/);
    expect(archiveSource).toMatch(/releaseArchive\.metrics\.burnedCount/);
  });
});
