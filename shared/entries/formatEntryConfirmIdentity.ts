/**
 * Confirm identity for soft-delete / restore / purge (SAFE-02 / D-08 / D-09).
 * Date · mood only — never reads diary body.
 *
 * Avoids importing `@/i18n` (expo-localization ESM) so the Wave 0 require()
 * harness can load this module under Jest. Date formatting matches
 * formatLocaleDate(..., 'long'); mood labels come from locale JSON.
 */

import type { AppLocale } from "@/i18n/mapDeviceLocale";
import enMood from "@/locales/en-US/mood.json";
import zhMood from "@/locales/zh-Hans/mood.json";
import type { MoodLevel } from "@/types";

const MOOD_BY_LOCALE: Record<AppLocale, typeof zhMood> = {
  "zh-Hans": zhMood,
  "en-US": enMood,
};

export function formatEntryConfirmIdentity(input: {
  timestamp: number;
  moodLevel: MoodLevel;
  locale: AppLocale;
}): string {
  const date = new Intl.DateTimeFormat(input.locale, {
    dateStyle: "long",
  }).format(new Date(input.timestamp));
  const moodCatalog = MOOD_BY_LOCALE[input.locale] ?? zhMood;
  const mood =
    moodCatalog.level[String(input.moodLevel) as keyof typeof moodCatalog.level]
      ?.label ?? "";
  return `${date} · ${mood}`;
}
