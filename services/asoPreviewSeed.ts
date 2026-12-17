/**
 * __DEV__ only — App Store 截图 / Preview 演示数据。
 * 禁止出现 Maestro / seed / UAT 等工程字样；内容需像真实日记、可上镜。
 */

import type { AppLocale } from "@/i18n/mapDeviceLocale";
import { setOnboardingMetaphorSeen } from "@/services/onboardingMetaphor";
import {
  saveLocalePreference,
  type LocalePreference,
} from "@/services/localeSettings";
import { getStorageKey, saveToStorage } from "@/store/modules/storage";
import { MoodLevel, Status, type MoodEntry } from "@/types";

export type AsoPreviewSeedOptions = {
  locale?: AppLocale;
  /** Active session user id; null → guest key */
  userId?: string | null;
};

type EntryDraft = Partial<MoodEntry> &
  Pick<MoodEntry, "id" | "timestamp" | "content">;

function dayOffset(daysAgo: number, hour = 14): number {
  const d = new Date();
  d.setHours(hour, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d.getTime();
}

function priorYearSameDay(yearsAgo: number, hour = 10): number {
  const now = new Date();
  return new Date(
    now.getFullYear() - yearsAgo,
    now.getMonth(),
    now.getDate(),
    hour,
    0,
    0,
    0,
  ).getTime();
}

function entry(partial: EntryDraft): MoodEntry {
  return {
    id: partial.id,
    timestamp: partial.timestamp,
    moodLevel: partial.moodLevel ?? MoodLevel.ANNOYED,
    content: partial.content,
    deadline: partial.deadline ?? "week",
    people: partial.people ?? [],
    triggers: partial.triggers ?? [],
    status: partial.status ?? Status.ACTIVE,
    resolvedAt: partial.resolvedAt,
    burnedAt: partial.burnedAt,
    deletedAt: partial.deletedAt,
  };
}

/** 中文演示人物：像昵称，不像「角色标签」占位。 */
const ZH = {
  friend: "小满",
  partner: "阿哲",
  family: "妈妈",
  colleague: "小林",
} as const;

/** English demo people: first-name feel, still non-identifying. */
const EN = {
  friend: "Sam",
  partner: "Alex",
  family: "Mom",
  colleague: "Jordan",
} as const;

/**
 * 丰富、可上镜的演示日记（气象站可翻、花园多盆、人物页有轨迹、往年今日有内容）。
 * `locale` 决定正文与人物名；结构（天数/状态）中英对齐，方便同构图双语截图。
 */
export function buildAsoPreviewEntries(
  now = new Date(),
  locale: AppLocale = "zh-Hans",
): MoodEntry[] {
  void now;
  const y1 = priorYearSameDay(1);
  const y2 = priorYearSameDay(2);
  const isEn = locale === "en-US";
  const P = isEn ? EN : ZH;

  if (isEn) {
    return [
      entry({
        id: "aso-en-friend-1",
        timestamp: dayOffset(0, 11),
        moodLevel: MoodLevel.ANNOYED,
        content:
          "Sam and I finally talked after weeks of tip-toeing. My hands shook, but saying it out loud felt lighter.",
        people: [P.friend],
        triggers: ["talking it out"],
        deadline: "today",
        status: Status.ACTIVE,
      }),
      entry({
        id: "aso-en-partner-1",
        timestamp: dayOffset(0, 19),
        moodLevel: MoodLevel.UPSET,
        content:
          "Dinner got sharp. On the walk home I kept replaying my tone — I want a gentler way to say what hurt.",
        people: [P.partner],
        triggers: ["closeness"],
        deadline: "today",
        status: Status.ACTIVE,
      }),
      entry({
        id: "aso-en-colleague-1",
        timestamp: dayOffset(1, 16),
        moodLevel: MoodLevel.UPSET,
        content:
          "Jordan and I disagree on the launch plan. Writing it here so I don't argue in the thread tonight.",
        people: [P.colleague],
        triggers: ["work"],
        deadline: "week",
        status: Status.ACTIVE,
      }),
      entry({
        id: "aso-en-family-1",
        timestamp: dayOffset(2, 21),
        moodLevel: MoodLevel.ANNOYED,
        content:
          "Mom's call was full of advice. I bristled, then remembered it's care wearing a loud coat.",
        people: [P.family],
        triggers: ["family"],
        deadline: "self",
        status: Status.PROCESSING,
      }),
      entry({
        id: "aso-en-friend-2",
        timestamp: dayOffset(3, 20),
        moodLevel: MoodLevel.ANGRY,
        content:
          "I snapped at Sam last week. We sat with tea yesterday and the air between us softened.",
        people: [P.friend],
        triggers: ["misread"],
        deadline: "self",
        status: Status.RESOLVED,
        resolvedAt: dayOffset(2, 9),
      }),
      entry({
        id: "aso-en-self-1",
        timestamp: dayOffset(4, 22),
        moodLevel: MoodLevel.ANNOYED,
        content:
          "Sky still pale after sunset. Three lines for myself — no proving, just landing.",
        people: [],
        triggers: ["self"],
        deadline: "self",
        status: Status.ACTIVE,
      }),
      entry({
        id: "aso-en-colleague-2",
        timestamp: dayOffset(5, 12),
        moodLevel: MoodLevel.UPSET,
        content:
          "Interrupted mid-sentence in the standup. Logged it, took a walk, will reply when my voice is steady.",
        people: [P.colleague],
        triggers: ["boundaries"],
        deadline: "later",
        status: Status.PROCESSING,
      }),
      entry({
        id: "aso-en-friend-3",
        timestamp: dayOffset(6, 18),
        moodLevel: MoodLevel.ANNOYED,
        content:
          "Sam cancelled last minute. Felt hollow for twenty minutes, then made tea and let it pass.",
        people: [P.friend],
        triggers: ["expectations"],
        deadline: "self",
        status: Status.RESOLVED,
        resolvedAt: dayOffset(5, 10),
      }),
      entry({
        id: "aso-en-partner-2",
        timestamp: dayOffset(7, 9),
        moodLevel: MoodLevel.ANGRY,
        content:
          "Chore fight with Alex. After cooling down we made a tiny shared list — not perfect, but kinder.",
        people: [P.partner],
        triggers: ["chores"],
        deadline: "week",
        status: Status.RESOLVED,
        resolvedAt: dayOffset(6, 20),
      }),
      entry({
        id: "aso-en-colleague-3",
        timestamp: dayOffset(9, 15),
        moodLevel: MoodLevel.FURIOUS,
        content:
          "Scope flipped again. Stepped outside for ten minutes before I typed anything I'd regret.",
        people: [P.colleague],
        triggers: ["pressure"],
        deadline: "later",
        status: Status.ACTIVE,
      }),
      entry({
        id: "aso-en-family-2",
        timestamp: dayOffset(11, 20),
        moodLevel: MoodLevel.UPSET,
        content:
          "A wedding joke at dinner landed wrong. Next time I want a soft, clear boundary ready.",
        people: [P.family],
        triggers: ["boundaries"],
        deadline: "month",
        status: Status.ACTIVE,
      }),
      entry({
        id: "aso-en-self-2",
        timestamp: dayOffset(13, 7),
        moodLevel: MoodLevel.ANNOYED,
        content:
          "Woke fuzzy. Wrote three lines and left the rest for later — enough for today.",
        people: [],
        triggers: ["self"],
        deadline: "self",
        status: Status.RESOLVED,
        resolvedAt: dayOffset(12, 21),
      }),
      entry({
        id: "aso-en-partner-3",
        timestamp: dayOffset(15, 21),
        moodLevel: MoodLevel.UPSET,
        content:
          "Old argument about weekends. We named what we each need — still practicing, not failing.",
        people: [P.partner],
        triggers: ["time"],
        deadline: "week",
        status: Status.BURNED,
        burnedAt: dayOffset(14, 22),
        resolvedAt: dayOffset(14, 22),
      }),
      entry({
        id: "aso-en-otd-1",
        timestamp: y1,
        moodLevel: MoodLevel.ANNOYED,
        content:
          "Same date last year — I wrote a small note after a hard talk. I made it through that weather.",
        people: [P.friend],
        triggers: ["memory"],
        deadline: "self",
        status: Status.RESOLVED,
        resolvedAt: y1 + 86400000,
      }),
      entry({
        id: "aso-en-otd-2",
        timestamp: y2,
        moodLevel: MoodLevel.UPSET,
        content:
          "Two years ago today the sky felt heavier. Looking back, that storm already passed.",
        people: [P.friend],
        triggers: ["growth"],
        deadline: "self",
        status: Status.RESOLVED,
        resolvedAt: y2 + 2 * 86400000,
      }),
    ];
  }

  return [
    entry({
      id: "aso-zh-friend-1",
      timestamp: dayOffset(0, 11),
      moodLevel: MoodLevel.ANNOYED,
      content:
        "和小满终于把憋了几周的话说开了。手心里一层汗，说完却轻了一点。",
      people: [P.friend],
      triggers: ["沟通"],
      deadline: "today",
      status: Status.ACTIVE,
    }),
    entry({
      id: "aso-zh-partner-1",
      timestamp: dayOffset(0, 19),
      moodLevel: MoodLevel.UPSET,
      content:
        "晚餐时语气冲了。回家路上一直回放自己的声音，想找个更温柔的说法。",
      people: [P.partner],
      triggers: ["亲密关系"],
      deadline: "today",
      status: Status.ACTIVE,
    }),
    entry({
      id: "aso-zh-colleague-1",
      timestamp: dayOffset(1, 16),
      moodLevel: MoodLevel.UPSET,
      content:
        "和小林在排期上意见不合。先写在这里，今晚不在群里硬吵。",
      people: [P.colleague],
      triggers: ["工作"],
      deadline: "week",
      status: Status.ACTIVE,
    }),
    entry({
      id: "aso-zh-family-1",
      timestamp: dayOffset(2, 21),
      moodLevel: MoodLevel.ANNOYED,
      content:
        "妈妈电话里叮嘱一大串，心里顶了一下——知道是关心，只是声音有点吵。",
      people: [P.family],
      triggers: ["家庭"],
      deadline: "self",
      status: Status.PROCESSING,
    }),
    entry({
      id: "aso-zh-friend-2",
      timestamp: dayOffset(3, 20),
      moodLevel: MoodLevel.ANGRY,
      content:
        "上周对小满发过火。昨天一起喝茶，空气慢慢松了，关系还想好好护。",
      people: [P.friend],
      triggers: ["误解"],
      deadline: "self",
      status: Status.RESOLVED,
      resolvedAt: dayOffset(2, 9),
    }),
    entry({
      id: "aso-zh-self-1",
      timestamp: dayOffset(4, 22),
      moodLevel: MoodLevel.ANNOYED,
      content: "天边还亮着。给自己写三行就好，不必一次证明全部。",
      people: [],
      triggers: ["自我"],
      deadline: "self",
      status: Status.ACTIVE,
    }),
    entry({
      id: "aso-zh-colleague-2",
      timestamp: dayOffset(5, 12),
      moodLevel: MoodLevel.UPSET,
      content:
        "会上被打断。先记下来，出去走一圈，等声音稳了再回。",
      people: [P.colleague],
      triggers: ["边界"],
      deadline: "later",
      status: Status.PROCESSING,
    }),
    entry({
      id: "aso-zh-friend-3",
      timestamp: dayOffset(6, 18),
      moodLevel: MoodLevel.ANNOYED,
      content:
        "小满临时取消了约定，失落了二十分钟，给自己倒了杯热水就过去了。",
      people: [P.friend],
      triggers: ["期待"],
      deadline: "self",
      status: Status.RESOLVED,
      resolvedAt: dayOffset(5, 10),
    }),
    entry({
      id: "aso-zh-partner-2",
      timestamp: dayOffset(7, 9),
      moodLevel: MoodLevel.ANGRY,
      content:
        "为家务和阿哲吵了一架。冷静后一起列了张小清单——不完美，但更温柔。",
      people: [P.partner],
      triggers: ["家务"],
      deadline: "week",
      status: Status.RESOLVED,
      resolvedAt: dayOffset(6, 20),
    }),
    entry({
      id: "aso-zh-colleague-3",
      timestamp: dayOffset(9, 15),
      moodLevel: MoodLevel.FURIOUS,
      content:
        "需求又改了一版。火气上来，出去走了十分钟再回工位。",
      people: [P.colleague],
      triggers: ["压力"],
      deadline: "later",
      status: Status.ACTIVE,
    }),
    entry({
      id: "aso-zh-family-2",
      timestamp: dayOffset(11, 20),
      moodLevel: MoodLevel.UPSET,
      content:
        "饭桌上催婚的玩笑让人不舒服。下次想好一句温和又清楚的挡法。",
      people: [P.family],
      triggers: ["边界"],
      deadline: "month",
      status: Status.ACTIVE,
    }),
    entry({
      id: "aso-zh-self-2",
      timestamp: dayOffset(13, 7),
      moodLevel: MoodLevel.ANNOYED,
      content: "早起毛毛的。写三行就收，剩下的事留给晚上的自己。",
      people: [],
      triggers: ["自我"],
      deadline: "self",
      status: Status.RESOLVED,
      resolvedAt: dayOffset(12, 21),
    }),
    entry({
      id: "aso-zh-partner-3",
      timestamp: dayOffset(15, 21),
      moodLevel: MoodLevel.UPSET,
      content:
        "周末安排又卡壳。和阿哲各自说清需要什么——还在练习，不是失败。",
      people: [P.partner],
      triggers: ["时间"],
      deadline: "week",
      status: Status.BURNED,
      burnedAt: dayOffset(14, 22),
      resolvedAt: dayOffset(14, 22),
    }),
    entry({
      id: "aso-zh-otd-1",
      timestamp: y1,
      moodLevel: MoodLevel.ANNOYED,
      content: "去年的今天，也是谈完话后轻轻记下一笔。那阵雨，我走过了。",
      people: [P.friend],
      triggers: ["回忆"],
      deadline: "self",
      status: Status.RESOLVED,
      resolvedAt: y1 + 86400000,
    }),
    entry({
      id: "aso-zh-otd-2",
      timestamp: y2,
      moodLevel: MoodLevel.UPSET,
      content: "两年前的自己，觉得天更沉。回看时，那片阴天已经散了。",
      people: [P.friend],
      triggers: ["成长"],
      deadline: "self",
      status: Status.RESOLVED,
      resolvedAt: y2 + 2 * 86400000,
    }),
  ];
}

async function setLocale(locale: AppLocale): Promise<void> {
  const preference: LocalePreference = { mode: "manual", locale };
  await saveLocalePreference(preference);
}

/**
 * 写入演示数据。录屏前请在路由层调用 LogBox.ignoreAllLogs(true) 去掉 Dev 黄条。
 */
export async function runAsoPreviewSeed(
  options: AsoPreviewSeedOptions = {},
): Promise<MoodEntry[]> {
  if (!__DEV__) {
    return [];
  }

  await setOnboardingMetaphorSeen(true);

  const locale = options.locale ?? "zh-Hans";
  await setLocale(locale);

  const entries = buildAsoPreviewEntries(new Date(), locale);
  const key = getStorageKey(options.userId ?? null);
  await saveToStorage(key, entries);
  return entries;
}
