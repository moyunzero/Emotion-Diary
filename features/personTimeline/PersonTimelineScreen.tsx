/**
 * Person Timeline — Garden Hero (UI-SPEC B / REL-01..04).
 */

import { AppScreenShell } from "@/components/AppScreenShell";
import EntryCard from "@/components/EntryCard/EntryCard";
import { getInsightsColors } from "@/components/Insights/constants";
import { buildRelationshipPotA11yLabel } from "@/components/Insights/relationshipPotA11y";
import { getGardenPresentationView } from "@/components/Insights/utils";
import { OnThisDayPersonSlot } from "@/components/onThisDay/OnThisDayPersonSlot";
import { Toast } from "@/components/Toast";
import { resolvePeopleLabel } from "@/i18n/resolvePresetLabel";
import { useReduceMotion } from "@/hooks/useReduceMotion";
import { useThemeStyles } from "@/hooks/useThemeStyles";
import { preparePlaybackAudioMode } from "@/shared/audio/coordinator";
import { forceCancelRecording } from "@/shared/audio/recordingCoordinator";
import { entriesOnThisDayPriorYears } from "@/shared/entries/onThisDay";
import {
  aggregateForPerson,
  entriesForPerson,
} from "@/shared/entries/personQueries";
import { formatRecentActivityLabel } from "@/shared/formatting";
import type { GardenPresentationId } from "@/shared/garden/growthStage";
import { buildPersonMentalMap } from "@/shared/garden/personMentalMap";
import { shouldArmStillWiltProgressFeedback } from "@/shared/garden/stillWiltProgressFeedback";
import { useAppStore } from "@/store/useAppStore";
import type { MoodEntry } from "@/types";
import {
  FlashList,
  type FlashListRef,
  type ListRenderItem,
} from "@shopify/flash-list";
import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";
import { Sprout } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { normalizePersonParam } from "./normalizePersonParam";
import { createPersonTimelineStyles } from "./personTimeline.styles";

/** Transient 回春 duration (D-06 / UI-SPEC): 6 seconds — parity with RelationshipGarden. */
const REVIVE_LABEL_MS = 6000;
/** Light still-wilt progress toast (G-28-2) — shorter than revive chrome. */
const STILL_WILT_PROGRESS_TOAST_MS = 2500;

export function PersonTimelineScreen() {
  const router = useRouter();
  const { t } = useTranslation("personTimeline");
  const { t: tInsights } = useTranslation("insights");
  const { t: tDashboard } = useTranslation("dashboard");
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const { colors } = useThemeStyles();
  const insightsColors = useMemo(
    () => getInsightsColors(colors),
    [colors],
  );
  const styles = useMemo(
    () => createPersonTimelineStyles(width, height, colors),
    [width, height, colors],
  );

  const entries = useAppStore((s) => s.entries);
  const effectiveLocale = useAppStore((s) => s.effectiveLocale);

  const { person: personRaw } = useLocalSearchParams<{
    person?: string | string[];
  }>();
  const person = normalizePersonParam(personRaw);

  /** Caller-owned hysteresis memory (D-15); remount clears dead-zone memory. */
  const [previousPresentation, setPreviousPresentation] =
    useState<GardenPresentationId | null>(null);
  const [showingRevive, setShowingRevive] = useState(false);
  const reviveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** FlashList ref — scent CTA scrolls; 29-04 reuses for editor restore. */
  const listRef = useRef<FlashListRef<MoodEntry>>(null);
  /** Y of「时光轨迹」block inside ListHeader — scrollToDiary target. */
  const diarySectionOffsetRef = useRef(0);
  /** D-10: stashed list contentOffset.y (onScroll). */
  const scrollOffsetYRef = useRef(0);
  /**
   * D-10 vs D-11: arm only while EntryCard editor is open on an already-focused
   * timeline. Cold open / first mount leave this false so offset stays 0 (MAP-01).
   */
  const restoreAfterEditorRef = useRef(false);
  /** Prior resolveRate for still-wilt progress feedback; null until first paint. */
  const priorResolveRateRef = useRef<number | null>(null);
  const [stillWiltToast, setStillWiltToast] = useState<{
    message: string;
    type: "info";
    duration: number;
  } | null>(null);
  /** Soft-delete success toast — parent-hosted so it survives EntryCard unmount (D-01..D-03). */
  const [recycleToast, setRecycleToast] = useState<{
    message: string;
    type: "success";
    duration: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (reviveTimerRef.current) {
        clearTimeout(reviveTimerRef.current);
        reviveTimerRef.current = null;
      }
    };
  }, []);

  const timeline = useMemo(
    () => (person ? entriesForPerson(entries, person) : []),
    [entries, person],
  );

  const aggregate = useMemo(
    () => (person ? aggregateForPerson(entries, person) : null),
    [entries, person],
  );

  const otd = useMemo(
    () =>
      person
        ? entriesOnThisDayPriorYears(entries, Date.now(), { person })
        : [],
    [entries, person],
  );

  useFocusEffect(
    useCallback(() => {
      // 进入页先预热播放会话，避免「未在气象站播过 → 时间线点播无声」
      void preparePlaybackAudioMode();
      return () => {
        useAppStore.getState().stopAudio();
        void forceCancelRecording();
      };
    }, []),
  );

  const presentationPalette = useMemo(
    () => ({
      bloomingColor: insightsColors.bloomingColor,
      growingColor: insightsColors.growingColor,
      // Seed uses burn/growing path for Phase 28 light-map; ΔE vs wilt dust (D-16)
      seedColor: insightsColors.growingColor,
      wiltDustColor: insightsColors.wiltDustColor,
      emptyPotColor: insightsColors.emptyPotColor,
    }),
    [insightsColors],
  );

  const presentationView = useMemo(() => {
    if (!aggregate) return null;
    return getGardenPresentationView(
      {
        resolveRate: aggregate.resolveRate,
        entryCount: aggregate.entryCount,
        previousPresentation,
      },
      presentationPalette,
      tInsights,
    );
  }, [aggregate, previousPresentation, presentationPalette, tInsights]);

  // Sync hysteresis memory + 回春 (leftWilt) or still-wilt progress toast (G-28-2)
  useEffect(() => {
    if (!presentationView || !aggregate) return;

    setPreviousPresentation((prev) =>
      prev === presentationView.presentation
        ? prev
        : presentationView.presentation,
    );

    const priorRate = priorResolveRateRef.current;
    const nextRate = aggregate.resolveRate;

    if (presentationView.leftWilt) {
      setShowingRevive(true);
      if (reviveTimerRef.current) {
        clearTimeout(reviveTimerRef.current);
      }
      reviveTimerRef.current = setTimeout(() => {
        setShowingRevive(false);
        reviveTimerRef.current = null;
      }, REVIVE_LABEL_MS);
      priorResolveRateRef.current = nextRate;
      return;
    }

    if (
      shouldArmStillWiltProgressFeedback({
        leftWilt: presentationView.leftWilt,
        presentation: presentationView.presentation,
        priorResolveRate: priorRate,
        nextResolveRate: nextRate,
      })
    ) {
      setStillWiltToast({
        message: t("feedback.stillWiltProgress"),
        type: "info",
        duration: STILL_WILT_PROGRESS_TOAST_MS,
      });
    }

    priorResolveRateRef.current = nextRate;
  }, [presentationView, aggregate, t]);

  const latestLabel = useMemo(() => {
    if (!aggregate) return t("metrics.emDash");
    return formatRecentActivityLabel(
      aggregate.latestTimestamp,
      new Date(),
      effectiveLocale,
      t("metrics.emDash"),
    );
  }, [aggregate, effectiveLocale, t]);

  const mentalMap = useMemo(() => {
    if (!presentationView) return null;
    return buildPersonMentalMap({
      entries: timeline,
      presentation: presentationView.presentation,
    });
  }, [timeline, presentationView]);

  const displayName = person ? resolvePeopleLabel(person) : "";

  const handleBurn = useCallback((_id: string) => {
    // EntryCard owns burnEntry; noop for Dashboard API compatibility
  }, []);

  const handleMovedToRecycle = useCallback(() => {
    setRecycleToast({
      message: tDashboard("alerts.moveToRecycle.success"),
      type: "success",
      duration: 2500,
    });
  }, [tDashboard]);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      // Deep link（无历史栈）时 back() 会抛 GO_BACK unhandled
      router.replace("/insights");
    }
  }, [router]);

  const handleEmptyRecord = useCallback(() => {
    router.push("/record");
  }, [router]);

  const handleScrollToDiary = useCallback(() => {
    const offset = diarySectionOffsetRef.current;
    listRef.current?.scrollToOffset({
      offset: Math.max(0, offset),
      animated: true,
    });
  }, []);

  /** D-10: stash contentOffset.y while browsing (throttle via scrollEventThrottle). */
  const handleListScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      scrollOffsetYRef.current = e.nativeEvent.contentOffset.y;
    },
    [],
  );

  /**
   * D-10: on editor close, restore stashed offset (animated: false).
   * D-11: only when restoreAfterEditor was armed — cold open never restores.
   */
  const handleEditModalVisibleChange = useCallback((visible: boolean) => {
    if (visible) {
      restoreAfterEditorRef.current = true;
      return;
    }
    if (!restoreAfterEditorRef.current) return;
    restoreAfterEditorRef.current = false;
    const offset = scrollOffsetYRef.current;
    requestAnimationFrame(() => {
      listRef.current?.scrollToOffset({
        offset: Math.max(0, offset),
        animated: false,
      });
    });
  }, []);

  const renderItem = useCallback<ListRenderItem<MoodEntry>>(
    ({ item }) => (
      <View style={styles.rowCard}>
        <EntryCard
          entry={item}
          onBurn={handleBurn}
          onEditModalVisibleChange={handleEditModalVisibleChange}
          onMovedToRecycle={handleMovedToRecycle}
        />
      </View>
    ),
    [handleBurn, handleEditModalVisibleChange, handleMovedToRecycle, styles],
  );

  const keyExtractor = useCallback((item: MoodEntry) => item.id, []);

  const listHeader = useMemo(() => {
    if (!aggregate || !presentationView || !mentalMap) return null;
    const displayLabel = showingRevive
      ? presentationView.reviveLabel
      : presentationView.label;
    const displayColor = showingRevive
      ? insightsColors.bloomingColor
      : presentationView.color;
    const Icon = presentationView.icon;
    // Soft opacity wash on revive; reduce-motion → plain text swap (no scale)
    const potOpacity = showingRevive && !reduceMotion ? 0.92 : 1;
    const weatherLabel =
      mentalMap.weatherMode != null
        ? t(`mentalMap.weather.${mentalMap.weatherMode}`)
        : null;
    const summaryText =
      weatherLabel != null
        ? t("mentalMap.summary", {
            count: mentalMap.entryCount,
            weather: weatherLabel,
          })
        : t("mentalMap.summarySparse", { count: mentalMap.entryCount });
    const temperatureText =
      weatherLabel != null
        ? t("mentalMap.temperature", { label: weatherLabel })
        : null;
    const showWiltSubtitle = presentationView.presentation === "wilt";
    return (
      <View>
        <View style={styles.hero} testID="person-timeline-hero">
          <View
            style={[
              styles.pot,
              {
                backgroundColor: `${displayColor}52`,
                opacity: potOpacity,
              },
            ]}
            accessibilityRole="image"
            accessibilityLabel={buildRelationshipPotA11yLabel(
              displayName,
              displayLabel,
            )}
          >
            <Icon size={48} color={displayColor} />
          </View>
          <Text
            style={styles.personName}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {displayName}
          </Text>
          <View
            style={[styles.ribbon, { backgroundColor: `${displayColor}59` }]}
          >
            <Text style={[styles.ribbonText, { color: displayColor }]}>
              {displayLabel}
            </Text>
          </View>
          <Text
            style={styles.mentalMapSummary}
            numberOfLines={3}
            testID="person-timeline-mental-map-summary"
          >
            {summaryText}
          </Text>
          {showWiltSubtitle ? (
            <Text
              style={[
                styles.wiltSubtitle,
                { color: insightsColors.wiltDustColor },
              ]}
              numberOfLines={2}
              testID="person-timeline-wilt-subtitle"
            >
              {tInsights("utils.presentation.wiltSubtitle")}
            </Text>
          ) : null}
          {temperatureText != null ? (
            <View
              style={styles.temperaturePill}
              testID="person-timeline-temperature"
            >
              <Text style={styles.temperaturePillText}>{temperatureText}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.metricStrip} testID="person-timeline-metrics">
          <View style={styles.metricCell}>
            <Text style={styles.metricValue}>{aggregate.entryCount}</Text>
            <Text style={styles.metricKey}>{t("metrics.count")}</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricCell}>
            <Text style={styles.metricValue} numberOfLines={1}>
              {latestLabel}
            </Text>
            <Text style={styles.metricKey}>{t("metrics.latest")}</Text>
          </View>
        </View>

        <View
          onLayout={(e) => {
            diarySectionOffsetRef.current = e.nativeEvent.layout.y;
          }}
        >
          <Text style={styles.sectionLabel}>{t("section.timeline")}</Text>
          <TouchableOpacity
            style={styles.scrollToDiaryCta}
            onPress={handleScrollToDiary}
            accessibilityRole="button"
            accessibilityLabel={t("mentalMap.scrollToDiary")}
            testID="person-timeline-scroll-to-diary"
          >
            <Text style={styles.scrollToDiaryCtaText}>
              {t("mentalMap.scrollToDiary")}
            </Text>
          </TouchableOpacity>
        </View>
        {otd.length > 0 ? (
          <View testID="person-timeline-otd-slot">
            <OnThisDayPersonSlot entries={otd.slice(0, 3)} />
          </View>
        ) : null}
      </View>
    );
  }, [
    aggregate,
    presentationView,
    mentalMap,
    showingRevive,
    insightsColors.bloomingColor,
    insightsColors.wiltDustColor,
    reduceMotion,
    displayName,
    latestLabel,
    otd,
    handleScrollToDiary,
    styles,
    t,
    tInsights,
  ]);

  const shellProps = {
    title: t("screen.title"),
    onBack: handleBack,
    backAccessibilityLabel: t("a11y.back"),
    headerStyle: styles.stackHeader,
    scrollable: false as const,
    style: styles.screenRoot,
  };

  if (!person) {
    return (
      <AppScreenShell {...shellProps}>
        <View
          style={styles.empty}
          testID="person-timeline-missing-person"
        >
          <Sprout size={40} color={colors.gray[300]} />
          <Text style={styles.emptyTitle}>{t("empty.missing.title")}</Text>
          <Text style={styles.emptyBody}>{t("empty.missing.body")}</Text>
          <TouchableOpacity
            style={styles.emptyCta}
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel={t("empty.missing.cta")}
            testID="person-timeline-missing-cta"
          >
            <Text style={styles.emptyCtaText}>{t("empty.missing.cta")}</Text>
          </TouchableOpacity>
        </View>
      </AppScreenShell>
    );
  }

  if (timeline.length === 0) {
    return (
      <AppScreenShell {...shellProps}>
        <View style={styles.empty} testID="person-timeline-empty">
          <Sprout size={40} color={colors.gray[300]} />
          <Text style={styles.emptyTitle}>{t("empty.timeline.title")}</Text>
          <Text style={styles.emptyBody}>{t("empty.timeline.body")}</Text>
          <TouchableOpacity
            style={styles.emptyCta}
            onPress={handleEmptyRecord}
            accessibilityRole="button"
            accessibilityLabel={t("empty.timeline.cta")}
            testID="person-timeline-empty-cta"
          >
            <Text style={styles.emptyCtaText}>{t("empty.timeline.cta")}</Text>
          </TouchableOpacity>
        </View>
        {/* Hosted outside empty body so last-entry soft-delete Toast still mounts (CR-01). */}
        {recycleToast ? (
          <Toast
            message={recycleToast.message}
            type={recycleToast.type}
            duration={recycleToast.duration}
            onHide={() => setRecycleToast(null)}
          />
        ) : null}
      </AppScreenShell>
    );
  }

  return (
    <AppScreenShell {...shellProps}>
      <View style={styles.screenContent}>
        <View style={styles.listWrap}>
          <FlashList
            ref={listRef}
            data={timeline}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            ListHeaderComponent={listHeader}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            onScroll={handleListScroll}
            scrollEventThrottle={16}
          />
        </View>
      </View>
      {stillWiltToast ? (
        <Toast
          message={stillWiltToast.message}
          type={stillWiltToast.type}
          duration={stillWiltToast.duration}
          onHide={() => setStillWiltToast(null)}
        />
      ) : null}
      {recycleToast ? (
        <Toast
          message={recycleToast.message}
          type={recycleToast.type}
          duration={recycleToast.duration}
          onHide={() => setRecycleToast(null)}
        />
      ) : null}
    </AppScreenShell>
  );
}
