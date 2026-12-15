/**
 * Phase 29-01 Wave 0 RED — personMentalMap temperature / summary pure rules
 * (MAP-01 / D-07 / D-08 / D-13). Module lands in 29-02.
 */

import { MoodLevel, Status, type MoodEntry } from '../../../../types';
import type { GardenPresentationId } from '../../../../shared/garden/growthStage';
import { buildPersonMentalMap } from '../../../../shared/garden/personMentalMap';

function fixture(
  overrides: Partial<MoodEntry> & Pick<MoodEntry, 'id' | 'timestamp' | 'moodLevel'>,
): MoodEntry {
  return {
    content: '',
    deadline: 'self',
    people: ['Alex'],
    triggers: [],
    status: Status.ACTIVE,
    ...overrides,
  };
}

describe('buildPersonMentalMap', () => {
  it('empty entries → weatherMode null and entryCount 0 (sparse path)', () => {
    const result = buildPersonMentalMap({
      entries: [],
      presentation: 'seed',
    });
    expect(result.entryCount).toBe(0);
    expect(result.weatherMode).toBeNull();
    expect(result.presentation).toBe('seed');
  });

  it('mode over last min(7, n) by timestamp; older rows outside window ignored', () => {
    // Newest 7: five cloudy (UPSET=2) + two sunny (ANNOYED=1) → mode cloudy
    // 8th oldest stormy must not pull mode to stormy
    const entries: MoodEntry[] = [
      fixture({ id: 'n1', timestamp: 800, moodLevel: MoodLevel.UPSET }),
      fixture({ id: 'n2', timestamp: 700, moodLevel: MoodLevel.UPSET }),
      fixture({ id: 'n3', timestamp: 600, moodLevel: MoodLevel.UPSET }),
      fixture({ id: 'n4', timestamp: 500, moodLevel: MoodLevel.UPSET }),
      fixture({ id: 'n5', timestamp: 400, moodLevel: MoodLevel.UPSET }),
      fixture({ id: 'n6', timestamp: 300, moodLevel: MoodLevel.ANNOYED }),
      fixture({ id: 'n7', timestamp: 200, moodLevel: MoodLevel.ANNOYED }),
      fixture({ id: 'old', timestamp: 100, moodLevel: MoodLevel.EXPLOSIVE }),
    ];
    const result = buildPersonMentalMap({
      entries,
      presentation: 'seedling',
    });
    expect(result.entryCount).toBe(8);
    expect(result.weatherMode).toBe('cloudy');
  });

  it('tie-break prefers milder weather bucket (sunny < cloudy < rainy < stormy)', () => {
    // Two sunny + two stormy in window → tie → milder sunny (D-07 / UI-SPEC)
    const entries: MoodEntry[] = [
      fixture({ id: 'a', timestamp: 40, moodLevel: MoodLevel.ANNOYED }),
      fixture({ id: 'b', timestamp: 30, moodLevel: MoodLevel.ANNOYED }),
      fixture({ id: 'c', timestamp: 20, moodLevel: MoodLevel.FURIOUS }),
      fixture({ id: 'd', timestamp: 10, moodLevel: MoodLevel.EXPLOSIVE }),
    ];
    const result = buildPersonMentalMap({
      entries,
      presentation: 'sprout',
    });
    expect(result.weatherMode).toBe('sunny');
  });

  it('presentation field echoes input presentation id (no re-threshold; D-13)', () => {
    const presentations: GardenPresentationId[] = [
      'seed',
      'sprout',
      'wilt',
      'bloom',
      'empty',
    ];
    for (const presentation of presentations) {
      const result = buildPersonMentalMap({
        entries: [
          fixture({ id: 'p', timestamp: 1, moodLevel: MoodLevel.ANGRY }),
        ],
        presentation,
      });
      expect(result.presentation).toBe(presentation);
    }
  });

  it('never requires entry.content for MAP-01 summary keys (D-08 privacy)', () => {
    // Content omitted — builder must still return count + weatherMode (D-08)
    const withoutContent = {
      id: 'priv',
      timestamp: 50,
      moodLevel: MoodLevel.ANGRY,
      deadline: 'self',
      people: ['Alex'],
      triggers: [],
      status: Status.ACTIVE,
    } as unknown as MoodEntry;

    const result = buildPersonMentalMap({
      entries: [withoutContent],
      presentation: 'bud',
    });
    expect(result.entryCount).toBe(1);
    expect(result.weatherMode).toBe('rainy');
    expect(result).not.toHaveProperty('content');
    expect(JSON.stringify(result)).not.toMatch(/diary|content/i);
  });
});
