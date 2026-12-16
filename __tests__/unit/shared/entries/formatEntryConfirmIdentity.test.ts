/**
 * Wave 0 RED (30-01 / SAFE-02): formatEntryConfirmIdentity lands in 30-03.
 * Fixtures include deliberate diary body text to prove identity never echoes content (D-08 / D-09 / T-30-01).
 */

import { MoodLevel } from "@/types";

/** Deliberate diary body — must never appear in confirm identity output. */
const DIARY_BODY =
  "今天和妈妈吵架了，心里很难受，这是日记正文绝不该出现在确认框";

type FormatEntryConfirmIdentity = (input: {
  timestamp: number;
  moodLevel: MoodLevel;
  locale: "zh-Hans" | "en-US";
}) => string;

function loadHelper(): FormatEntryConfirmIdentity | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require("@/shared/entries/formatEntryConfirmIdentity") as {
      formatEntryConfirmIdentity?: FormatEntryConfirmIdentity;
    };
    return mod.formatEntryConfirmIdentity ?? null;
  } catch {
    return null;
  }
}

describe("formatEntryConfirmIdentity", () => {
  const formatEntryConfirmIdentity = loadHelper();

  it("exports formatEntryConfirmIdentity (lands in 30-03)", () => {
    expect(formatEntryConfirmIdentity).toEqual(expect.any(Function));
  });

  it("returns date · mood only and never includes diary body (D-08 / D-09)", () => {
    expect(formatEntryConfirmIdentity).toEqual(expect.any(Function));
    const entryFixture = {
      timestamp: Date.UTC(2025, 2, 10, 12),
      moodLevel: MoodLevel.ANNOYED,
      content: DIARY_BODY,
      locale: "zh-Hans" as const,
    };

    const identity = formatEntryConfirmIdentity!({
      timestamp: entryFixture.timestamp,
      moodLevel: entryFixture.moodLevel,
      locale: entryFixture.locale,
    });

    expect(typeof identity).toBe("string");
    expect(identity.length).toBeGreaterThan(0);
    expect(identity).toMatch(/·/);
    expect(identity).not.toContain(DIARY_BODY);
    expect(identity).not.toContain("日记正文");
    expect(identity).not.toContain(entryFixture.content);
  });

  it("keeps identity free of English diary body fixtures too", () => {
    expect(formatEntryConfirmIdentity).toEqual(expect.any(Function));
    const enBody = "SECRET_DIARY_BODY_MUST_NOT_LEAK into soft-delete confirms";
    const identity = formatEntryConfirmIdentity!({
      timestamp: Date.UTC(2025, 2, 10, 12),
      moodLevel: MoodLevel.UPSET,
      locale: "en-US",
    });
    expect(identity).not.toContain(enBody);
    expect(identity).toMatch(/·/);
  });
});
