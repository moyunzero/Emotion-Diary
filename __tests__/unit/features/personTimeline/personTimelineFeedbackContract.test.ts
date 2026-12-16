/**
 * Phase 31.1 A+D feedback source contract (DEBT-A / DEBT-D / D-15 / D-16).
 * Asserts PersonTimelineScreen wiring for recycle Toast + still-wilt/revive —
 * no RNTL; readRepoFile only.
 */

import fs from 'fs';
import path from 'path';

const root = path.join(__dirname, '../../../..');

function readRepoFile(relPath: string): string {
  const abs = path.join(root, relPath);
  expect(fs.existsSync(abs)).toBe(true);
  return fs.readFileSync(abs, 'utf8');
}

describe('personTimelineFeedbackContract D (still-wilt / revive)', () => {
  const src = () =>
    readRepoFile('features/personTimeline/PersonTimelineScreen.tsx');

  it('defines REVIVE_LABEL_MS = 6000 (D-16)', () => {
    expect(src()).toMatch(/REVIVE_LABEL_MS\s*=\s*6000/);
  });

  it('arms revive clear via setTimeout(..., REVIVE_LABEL_MS) and clears on unmount', () => {
    const timeline = src();
    expect(timeline).toMatch(
      /setTimeout\s*\(\s*\(\s*\)\s*=>\s*\{[\s\S]*?\}\s*,\s*REVIVE_LABEL_MS\s*\)/,
    );
    expect(timeline).toMatch(/clearTimeout\s*\(\s*reviveTimerRef\.current\s*\)/);
  });

  it('wires shouldArmStillWiltProgressFeedback → setStillWiltToast (D-16)', () => {
    const timeline = src();
    expect(timeline).toMatch(/shouldArmStillWiltProgressFeedback\s*\(/);
    expect(timeline).toMatch(/setStillWiltToast\s*\(/);
  });

  it('renders stillWiltToast with STILL_WILT_PROGRESS_TOAST_MS', () => {
    const timeline = src();
    expect(timeline).toMatch(/STILL_WILT_PROGRESS_TOAST_MS\s*=\s*2500/);
    expect(timeline).toMatch(/stillWiltToast\s*\?/);
    expect(timeline).toMatch(/duration:\s*STILL_WILT_PROGRESS_TOAST_MS/);
  });
});

describe('personTimelineFeedbackContract A (recycle mastery Toast)', () => {
  const src = () =>
    readRepoFile('features/personTimeline/PersonTimelineScreen.tsx');

  it('passes onMovedToRecycle={handleMovedToRecycle} to EntryCard (D-01)', () => {
    expect(src()).toMatch(/onMovedToRecycle=\{handleMovedToRecycle\}/);
  });

  it('hosts separate recycleToast state (D-03)', () => {
    const timeline = src();
    expect(timeline).toMatch(/const\s+\[recycleToast,\s*setRecycleToast\]/);
    expect(timeline).toMatch(/recycleToast\s*\?/);
    // Dual slots — stillWilt remains
    expect(timeline).toMatch(/const\s+\[stillWiltToast,\s*setStillWiltToast\]/);
  });

  it('mounts recycleToast on empty timeline path (CR-01 / last-entry soft-delete)', () => {
    const timeline = src();
    const emptyIdx = timeline.indexOf('person-timeline-empty');
    expect(emptyIdx).toBeGreaterThan(-1);
    // Between empty marker and the populated FlashList return, Toast must still host recycleToast
    const afterEmpty = timeline.slice(emptyIdx);
    const flashIdx = afterEmpty.indexOf('FlashList');
    const emptyRegion = flashIdx === -1 ? afterEmpty : afterEmpty.slice(0, flashIdx);
    expect(emptyRegion).toMatch(/recycleToast\s*\?/);
  });

  it('uses dashboard alerts.moveToRecycle.success via tDashboard (D-04)', () => {
    const timeline = src();
    expect(timeline).toMatch(/useTranslation\s*\(\s*["']dashboard["']\s*\)/);
    expect(timeline).toMatch(
      /tDashboard\s*\(\s*["']alerts\.moveToRecycle\.success["']\s*\)/,
    );
  });
});
