/**
 * TRUST-04 / TRUST-05 — ban guilt/scoring default copy in product locales
 */

import zhDashboard from "@/locales/zh-Hans/dashboard.json";
import enDashboard from "@/locales/en-US/dashboard.json";
import zhInsights from "@/locales/zh-Hans/insights.json";
import enInsights from "@/locales/en-US/insights.json";
import zhAi from "@/locales/zh-Hans/ai.json";
import enAi from "@/locales/en-US/ai.json";
import zhReview from "@/locales/zh-Hans/review.json";
import enReview from "@/locales/en-US/review.json";
import zhRetention from "@/locales/zh-Hans/retention.json";
import enRetention from "@/locales/en-US/retention.json";
import zhPersonTimeline from "@/locales/zh-Hans/personTimeline.json";
import enPersonTimeline from "@/locales/en-US/personTimeline.json";
import zhOnThisDay from "@/locales/zh-Hans/onThisDay.json";
import enOnThisDay from "@/locales/en-US/onThisDay.json";
import zhProfile from "@/locales/zh-Hans/profile.json";
import enProfile from "@/locales/en-US/profile.json";
import zhRecycle from "@/locales/zh-Hans/recycle.json";
import enRecycle from "@/locales/en-US/recycle.json";

const ZH_BANNED = [
  "解决率",
  "该浇水啦",
  "需要浇水",
  "需浇水",
  "缺水",
  "该浇了",
  "等你照料",
  "高风险",
  "中风险",
  "低风险",
  "提前做好准备",
  "回来浇浇水",
  "你应该",
] as const;

const EN_BANNED = [
  "resolution rate",
  "resolution trend",
  "needs water",
  "needs watering",
  "needs a little water",
  "Waiting for care",
  "high risk",
  "high-risk",
  "medium risk",
  "low risk",
  "plan ahead",
  "give it a little water",
  "water your inner garden",
  "you should",
] as const;

function collectLeafStrings(
  obj: Record<string, unknown>,
  prefix = "",
): Array<[string, string]> {
  const leaves: Array<[string, string]> = [];
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      leaves.push(
        ...collectLeafStrings(value as Record<string, unknown>, path),
      );
    } else if (typeof value === "string") {
      leaves.push([path, value]);
    } else if (Array.isArray(value)) {
      value.forEach((item, index) => {
        if (typeof item === "string") {
          leaves.push([`${path}[${index}]`, item]);
        } else if (item !== null && typeof item === "object") {
          leaves.push(
            ...collectLeafStrings(
              item as Record<string, unknown>,
              `${path}[${index}]`,
            ),
          );
        }
      });
    }
  }
  return leaves;
}

function findBannedHits(
  namespace: string,
  tree: Record<string, unknown>,
  banned: readonly string[],
  caseInsensitive: boolean,
): string[] {
  const hits: string[] = [];
  for (const [keyPath, value] of collectLeafStrings(tree)) {
    const haystack = caseInsensitive ? value.toLowerCase() : value;
    for (const phrase of banned) {
      const needle = caseInsensitive ? phrase.toLowerCase() : phrase;
      if (haystack.includes(needle)) {
        hits.push(`${namespace}.${keyPath}`);
        break;
      }
    }
  }
  return hits;
}

const NAMESPACES: Array<{
  name: string;
  zh: Record<string, unknown>;
  en: Record<string, unknown>;
}> = [
  { name: "dashboard", zh: zhDashboard, en: enDashboard },
  { name: "insights", zh: zhInsights, en: enInsights },
  { name: "ai", zh: zhAi, en: enAi },
  { name: "review", zh: zhReview, en: enReview },
  { name: "retention", zh: zhRetention, en: enRetention },
  { name: "personTimeline", zh: zhPersonTimeline, en: enPersonTimeline },
  { name: "onThisDay", zh: zhOnThisDay, en: enOnThisDay },
  { name: "profile", zh: zhProfile, en: enProfile },
  { name: "recycle", zh: zhRecycle, en: enRecycle },
];

/** EASE-02: key-path bans on revisit title/subtitle only (D-07 leaves dailyReminder alone). */
const REVISIT_PRESSURE_ZH = [
  "天前",
  "浇浇水",
  "缺水",
  "该浇了",
  "你应该",
  "再记一笔会更有力气",
] as const;

const REVISIT_PRESSURE_EN = [
  "days ago",
  "catch up",
  "catch-up",
  "streak",
  "you should",
  "needs water",
] as const;

function revisitTitleSubtitleLeaves(
  tree: Record<string, unknown>,
): Array<[string, string]> {
  return collectLeafStrings(tree).filter(
    ([path]) =>
      path.startsWith("revisitBanner.title.") ||
      path.startsWith("revisitBanner.subtitle."),
  );
}

describe("trustCopyGuard — banned guilt/scoring phrases", () => {
  it("banlists include coach 你应该 / you should (D-02 mental-map)", () => {
    expect((ZH_BANNED as readonly string[]).includes("你应该")).toBe(true);
    expect((EN_BANNED as readonly string[]).includes("you should")).toBe(true);
  });

  it("zh-Hans dashboard/insights/ai/review/retention/personTimeline/onThisDay/profile/recycle have no banned substrings", () => {
    const hits = NAMESPACES.flatMap(({ name, zh }) =>
      findBannedHits(name, zh, ZH_BANNED, false),
    );
    expect(hits).toEqual([]);
  });

  it("en-US dashboard/insights/ai/review/retention/personTimeline/onThisDay/profile/recycle have no banned substrings", () => {
    const hits = NAMESPACES.flatMap(({ name, en }) =>
      findBannedHits(name, en, EN_BANNED, true),
    );
    expect(hits).toEqual([]);
  });

  it("zh-Hans revisitBanner title/subtitle free of days-ago / catch-up pressure (EASE-02)", () => {
    const hits: string[] = [];
    for (const [path, value] of revisitTitleSubtitleLeaves(zhRetention)) {
      for (const phrase of REVISIT_PRESSURE_ZH) {
        if (value.includes(phrase)) {
          hits.push(`retention.${path}`);
          break;
        }
      }
    }
    expect(hits).toEqual([]);
  });

  it("en-US revisitBanner title/subtitle free of days-ago / catch-up pressure (EASE-02)", () => {
    const hits: string[] = [];
    for (const [path, value] of revisitTitleSubtitleLeaves(enRetention)) {
      const haystack = value.toLowerCase();
      for (const phrase of REVISIT_PRESSURE_EN) {
        if (haystack.includes(phrase.toLowerCase())) {
          hits.push(`retention.${path}`);
          break;
        }
      }
    }
    expect(hits).toEqual([]);
  });

  // Wave 0 RED (D-14): UI-SPEC observational warmth — greens in 31-02 when personSlot copy lands
  it("onThisDay personSlot.label carries UI-SPEC observational warmth (你曾经 / you once)", () => {
    expect(zhOnThisDay.personSlot.label).toContain("你曾经");
    expect(enOnThisDay.personSlot.label.toLowerCase()).toContain("you once");
  });
});
