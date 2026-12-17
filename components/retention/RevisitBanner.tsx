/**
 * 回访轻入口（A2）：距上次记录较久时展示。
 */

import { getRetentionNow } from "@/shared/retention/getRetentionNow";
import { resolveRevisitPresentationKey } from "@/shared/retention/resolveRevisitPresentationKey";
import { shouldShowRevisitBanner } from "@/shared/retention/touchpoints";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useThemeStyles } from "@/hooks/useThemeStyles";
import { useRouter } from "expo-router";
import { PenLine, X } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Pressable,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { createRevisitBannerStyles } from "./retention.styles";

const DISMISS_KEY = "retention_revisit_dismissed_until";

function endOfLocalDayMs(now: Date = new Date()): number {
  const d = new Date(now);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

type RevisitEntries = readonly import("@/types").MoodEntry[];

type RevisitBannerProps = {
  entries: RevisitEntries;
  /** When set (Dashboard), dismiss flips parent `show` so FlashList drops ListHeader. */
  onDismiss?: () => void;
};

/**
 * Dashboard must omit FlashList `ListHeaderComponent` when `show` is false.
 * Passing `<RevisitBanner />` that returns null still wraps CompatView in
 * FlashList 2 and can leave a ~WeatherStation-tall blank under the filter.
 */
export function useRevisitBannerVisibility(entries: RevisitEntries): {
  show: boolean;
  dismiss: () => void;
} {
  const [dismissedUntil, setDismissedUntil] = useState<number | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(DISMISS_KEY).then((raw) => {
      if (!raw) return;
      const n = Number.parseInt(raw, 10);
      if (!Number.isNaN(n)) setDismissedUntil(n);
    });
  }, []);

  const nowMs = getRetentionNow().getTime();
  const show = useMemo(
    () => shouldShowRevisitBanner(entries, dismissedUntil, nowMs).show,
    [entries, dismissedUntil, nowMs],
  );

  const dismiss = useCallback(() => {
    const until = endOfLocalDayMs(getRetentionNow());
    setDismissedUntil(until);
    AsyncStorage.setItem(DISMISS_KEY, String(until)).catch(() => {});
  }, []);

  return { show, dismiss };
}

export function RevisitBanner({ entries, onDismiss }: RevisitBannerProps) {
  const router = useRouter();
  const { t } = useTranslation("retention");
  const { width, height } = useWindowDimensions();
  const { colors } = useThemeStyles();
  const styles = useMemo(
    () => createRevisitBannerStyles(width, height, colors),
    [width, height, colors],
  );

  const presentationId = useMemo(
    () => resolveRevisitPresentationKey(entries),
    [entries],
  );

  const handleDismiss = useCallback(() => {
    onDismiss?.();
  }, [onDismiss]);

  const title = t(`revisitBanner.title.${presentationId}`);

  return (
    <View style={styles.banner} testID="revisit-banner-root">
      <View style={styles.row}>
        <PenLine size={18} color={colors.tab.active} />
        <View style={styles.textCol}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle} testID="revisit-banner-subtitle">
            {t(`revisitBanner.subtitle.${presentationId}`)}
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleDismiss}
          accessibilityRole="button"
          accessibilityLabel={t("revisitBanner.dismiss")}
        >
          <X size={18} color={colors.gray[400]} />
        </TouchableOpacity>
      </View>
      <Pressable
        style={({ pressed }) => [
          styles.action,
          pressed && styles.actionPressed,
        ]}
        onPress={() => router.push("/record")}
        accessibilityRole="button"
        testID="revisit-banner-action"
      >
        <Text style={styles.actionText}>{t("revisitBanner.action")}</Text>
      </Pressable>
    </View>
  );
}
