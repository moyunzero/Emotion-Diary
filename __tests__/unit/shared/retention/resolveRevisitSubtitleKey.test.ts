import { MoodLevel, Status, type MoodEntry } from "@/types";
import { resolveGardenPresentation } from "@/shared/garden/growthStage";
import { resolveRevisitSubtitleKey } from "@/shared/retention/resolveRevisitSubtitleKey";

/**
 * Wave 0 (30-01): prefer production name `resolveRevisitPresentationKey` (30-02
 * rename / thin re-export). Until then bind the current export so assertions
 * fail on presentation-oracle semantics (empty / wilt), not import load errors.
 */
const resolveRevisitPresentationKey = resolveRevisitSubtitleKey;

function makeEntry(
  partial: Partial<MoodEntry> & { id: string; timestamp: number },
): MoodEntry {
  return {
    id: partial.id,
    timestamp: partial.timestamp,
    moodLevel: partial.moodLevel ?? MoodLevel.ANNOYED,
    content: "x",
    deadline: "later",
    people: [],
    triggers: [],
    status: partial.status ?? Status.ACTIVE,
    deletedAt: partial.deletedAt,
  };
}

describe("resolveRevisitPresentationKey", () => {
  it("returns empty for empty visible entries (D-05 / D-06)", () => {
    expect(resolveRevisitPresentationKey([])).toBe("empty");
    expect(
      resolveGardenPresentation({ resolveRate: 0, entryCount: 0 }).presentation,
    ).toBe("empty");
  });

  it("returns wilt for ≥5 entries with rate < 0.2 and previous null (D-05)", () => {
    const entries = [
      makeEntry({ id: "a", timestamp: 1, status: Status.ACTIVE }),
      makeEntry({ id: "b", timestamp: 2, status: Status.ACTIVE }),
      makeEntry({ id: "c", timestamp: 3, status: Status.ACTIVE }),
      makeEntry({ id: "d", timestamp: 4, status: Status.ACTIVE }),
      makeEntry({ id: "e", timestamp: 5, status: Status.ACTIVE }),
    ];
    expect(resolveRevisitPresentationKey(entries)).toBe("wilt");
    expect(
      resolveGardenPresentation({
        resolveRate: 0,
        entryCount: 5,
        previousPresentation: null,
      }).presentation,
    ).toBe("wilt");
  });

  it("returns bloom for all-resolved entries", () => {
    const entries = [
      makeEntry({ id: "a", timestamp: 1, status: Status.RESOLVED }),
      makeEntry({ id: "b", timestamp: 2, status: Status.RESOLVED }),
      makeEntry({ id: "c", timestamp: 3, status: Status.RESOLVED }),
    ];
    expect(resolveRevisitPresentationKey(entries)).toBe("bloom");
  });

  it("returns seedling for 2/4 resolved entries", () => {
    const entries = [
      makeEntry({ id: "a", timestamp: 1, status: Status.RESOLVED }),
      makeEntry({ id: "b", timestamp: 2, status: Status.RESOLVED }),
      makeEntry({ id: "c", timestamp: 3, status: Status.ACTIVE }),
      makeEntry({ id: "d", timestamp: 4, status: Status.ACTIVE }),
    ];
    expect(resolveRevisitPresentationKey(entries)).toBe("seedling");
  });

  it("returns empty when only soft-deleted entries exist", () => {
    const entries = [
      makeEntry({
        id: "a",
        timestamp: 1,
        deletedAt: Date.now(),
      }),
    ];
    expect(() => resolveRevisitPresentationKey(entries)).not.toThrow();
    expect(resolveRevisitPresentationKey(entries)).toBe("empty");
  });
});
