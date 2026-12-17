/**
 * D-08..D-10: ResolveRate gold fixtures against shared/garden SSoT.
 * Cases locked by D-09 — no PROCESSING/BURNED matrix expansion.
 */

import { MoodLevel, Status, type MoodEntry } from '@/types';
import { computeResolveRate } from '@/shared/garden/computeResolveRate';

function makeEntry(
  partial: Partial<MoodEntry> & { id: string },
): MoodEntry {
  return {
    id: partial.id,
    timestamp: partial.timestamp ?? 1000,
    moodLevel: partial.moodLevel ?? MoodLevel.ANNOYED,
    content: partial.content ?? 'x',
    deadline: 'later',
    people: [],
    triggers: [],
    status: partial.status ?? Status.ACTIVE,
    deletedAt: partial.deletedAt,
  };
}

/** Build entries so resolve rate ≈ target (denominator excludes soft-deleted). */
function entriesAtRate(
  resolvedCount: number,
  totalCount: number,
): MoodEntry[] {
  const entries: MoodEntry[] = [];
  for (let i = 0; i < resolvedCount; i++) {
    entries.push(makeEntry({ id: `r-${i}`, status: Status.RESOLVED }));
  }
  for (let i = resolvedCount; i < totalCount; i++) {
    entries.push(makeEntry({ id: `a-${i}` }));
  }
  return entries;
}

describe('computeResolveRate (shared SSoT gold)', () => {
  it('empty [] → 0', () => {
    expect(computeResolveRate([])).toBe(0);
  });

  it('all soft-deleted only → 0', () => {
    const entries = [
      makeEntry({ id: 's1', deletedAt: Date.now() }),
      makeEntry({ id: 's2', deletedAt: Date.now(), status: Status.RESOLVED }),
    ];
    expect(computeResolveRate(entries)).toBe(0);
  });

  it('entriesAtRate(2,5) + one soft-deleted → toBeCloseTo(0.4)', () => {
    const entries = [
      ...entriesAtRate(2, 5),
      makeEntry({ id: 'soft', deletedAt: Date.now() }),
    ];
    expect(computeResolveRate(entries)).toBeCloseTo(0.4);
  });

  it('all visible RESOLVED → 1', () => {
    const entries = entriesAtRate(3, 3);
    expect(computeResolveRate(entries)).toBe(1);
  });
});
