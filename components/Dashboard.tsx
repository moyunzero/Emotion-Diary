import { formatLocaleDate } from "@/shared/formatting";
import {
  filterDashboardEntries,
  getDashboardEntryItemType,
  type DashboardFilterType,
} from "@/shared/entries/dashboardFilter";
import {
  buildDashboardDaySections,
  type DashboardDayItem,
} from "@/shared/entries/dayGroup";
import {
  computeWeatherNarrative,
  getWeatherEmptyReason,
} from "@/shared/weather/weatherNarrative";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { FlashList, FlashListRef, ListRenderItem } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { CloudSun, Flame, Leaf, Sprout } from "lucide-react-native";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import {
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useShallow } from "zustand/shallow";
import {
  DASHBOARD_SEGMENT_ORDER,
  getDashboardSegmentA11yLabel,
  getDashboardSegmentShortLabel,
} from "@/utils/dashboardSegmentLabels";
import { useThemeStyles } from "../hooks/useThemeStyles";
import { useAppStore } from "../store/useAppStore";
import { createDashboardStyles } from "../styles/components/Dashboard.styles";
import {
  registerAsoDashboardScroller,
  requestAsoDashboardScroll,
} from "@/services/asoPreviewScroll";
import { AppButton } from "./ui/AppButton";
import { AppSegmentedControl } from "./ui/AppSegmentedControl";
import { AppScreenShell } from "./AppScreenShell";
import Avatar from "./Avatar";
import EntryCard from "./EntryCard";
import {
  RevisitBanner,
  useRevisitBannerVisibility,
} from "./retention/RevisitBanner";
import { Toast } from "./Toast";
import WeatherStation from "./WeatherStation";

// Type alias for dashboard filter (shared with dashboardFilter.ts)
type DashboardFilter = DashboardFilterType;

const EMPTY_FILTER_ICONS: Record<
  DashboardFilter,
  React.ComponentType<{ size?: number; color?: string }>
> = {
  active: Sprout,
  resolved: Leaf,
  burned: Flame,
  all: CloudSun,
};

const FILTER_OPTIONS: DashboardFilter[] = [...DASHBOARD_SEGMENT_ORDER];

const Dashboard: React.FC = () => {
  const { t } = useTranslation("dashboard");
  const router = useRouter();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const tabBarHeight = useBottomTabBarHeight();
  const { colors } = useThemeStyles();
  const styles = useMemo(
    () => createDashboardStyles(windowWidth, windowHeight, colors),
    [windowWidth, windowHeight, colors],
  );

  // 优化：使用单个 selector 减少多次渲染，使用 useShallow 避免无限循环
  const { entries, weather, user, effectiveLocale } = useAppStore(
    useShallow((state) => ({
      entries: state.entries,
      weather: state.weather,
      user: state.user,
      effectiveLocale: state.effectiveLocale,
    }))
  );
  const [filter, setFilter] = useState<DashboardFilter>("all");
  const listRef = useRef<FlashListRef<DashboardDayItem>>(null);
  /** Soft-delete success toast — lives on Dashboard so it survives EntryCard unmount (D-12). */
  const [recycleToast, setRecycleToast] = useState<{
    message: string;
    type: "success";
    duration: number;
  } | null>(null);
  /** App Preview：下滑时强制刷屏，避免 simctl 静止不写帧 */
  const [asoFramePulse, setAsoFramePulse] = useState(0);
  const asoPulseRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // App Preview：aso-scroll-trigger → animated 下滑 + 帧脉冲
  useEffect(() => {
    if (!__DEV__) {
      return;
    }
    registerAsoDashboardScroller((offset, animated) => {
      listRef.current?.scrollToOffset({ offset, animated });
    });
    return () => {
      registerAsoDashboardScroller(null);
      if (asoPulseRef.current) {
        clearInterval(asoPulseRef.current);
        asoPulseRef.current = null;
      }
    };
  }, []);

  // 加载过滤偏好
  useEffect(() => {
    const loadFilterPreference = async () => {
      try {
        const savedFilter = await AsyncStorage.getItem("dashboard_filter");
        if (
          savedFilter &&
          (FILTER_OPTIONS as readonly string[]).includes(savedFilter)
        ) {
          setFilter(savedFilter as DashboardFilter);
        }
      } catch (error) {
        console.error("加载过滤偏好失败:", error);
      }
    };
    loadFilterPreference();
  }, []);

  // 保存过滤偏好（键 dashboard_filter 不变 · D-21）
  // 换分段回顶：scrollToOffset，不 key=filter 重挂（重挂首帧测高会把卡片明显上拽）
  const handleFilterChange = useCallback(
    (newFilter: DashboardFilter) => {
      if (newFilter === filter) return;
      setFilter(newFilter);
      AsyncStorage.setItem("dashboard_filter", newFilter).catch((err) => {
        console.error("保存过滤偏好失败:", err);
      });
      requestAnimationFrame(() => {
        listRef.current?.scrollToOffset({ offset: 0, animated: false });
      });
    },
    [filter],
  );

  const filteredEntries = useMemo(
    () => filterDashboardEntries(entries, filter),
    [entries, filter],
  );

  // D-43/D-44: filter first, then day-group; no empty day headers
  const listItems = useMemo(
    () => buildDashboardDaySections(filteredEntries, new Date(), effectiveLocale),
    [filteredEntries, effectiveLocale],
  );

  const getItemType = useCallback((item: DashboardDayItem) => {
    if (item.type === "dayHeader") return "dayHeader";
    return getDashboardEntryItemType(item.entry);
  }, []);

  const segmentItems = useMemo(
    () =>
      FILTER_OPTIONS.map((key) => ({
        value: key,
        label: getDashboardSegmentShortLabel(key, effectiveLocale),
        accessibilityLabel: getDashboardSegmentA11yLabel(key, effectiveLocale),
      })),
    [effectiveLocale],
  );

  const weatherEmptyReason = useMemo(
    () => getWeatherEmptyReason(entries),
    [entries],
  );
  const weatherAdvice = useMemo((): string => {
    const { adviceKey } = computeWeatherNarrative(entries, weather.condition);
    const translated = String(t(adviceKey as never));
    if (translated !== adviceKey) {
      return translated;
    }
    const fallbackKey =
      `weatherStation.descriptions.${weather.condition}` as const;
    const fallback = t(fallbackKey);
    return fallback === fallbackKey
      ? t("weatherStation.descriptions.sunny")
      : fallback;
  }, [entries, weather.condition, t]);
  const emptyStateContent = useMemo(
    () => ({
      title: t(`empty.${filter}.title`),
      desc: t(`empty.${filter}.desc`),
      cta: t(`empty.${filter}.cta`),
      ctaA11y: t(`empty.${filter}.ctaA11y`),
      ctaHint: t(`empty.${filter}.ctaHint`),
      showButton: true,
    }),
    [t, filter],
  );
  const EmptyFilterIcon = EMPTY_FILTER_ICONS[filter];
  const { show: showRevisitBanner, dismiss: dismissRevisitBanner } =
    useRevisitBannerVisibility(entries);

  // 焚烧处理函数已在 EntryCard 内部处理，这里无需操作
  const handleBurn = useCallback((_id: string) => {
    // EntryCard 内部会调用 burnEntry，这里保留空函数用于兼容
  }, []);

  const handleMovedToRecycle = useCallback(() => {
    setRecycleToast({
      message: t("alerts.moveToRecycle.success"),
      type: "success",
      duration: 2500,
    });
  }, [t]);

  const renderItem = useCallback<ListRenderItem<DashboardDayItem>>(
    ({ item }) => {
      if (item.type === "dayHeader") {
        return (
          <View
            style={styles.dayHeader}
            accessibilityRole="header"
            accessibilityLabel={item.label}
            testID={`dashboard-day-header-${item.dayKey}`}
          >
            <Text style={[styles.dayHeaderText, { color: colors.text.secondary }]}>
              {item.label}
            </Text>
          </View>
        );
      }
      return (
        <EntryCard
          entry={item.entry}
          onBurn={handleBurn}
          onMovedToRecycle={handleMovedToRecycle}
        />
      );
    },
    [
      handleBurn,
      handleMovedToRecycle,
      styles.dayHeader,
      styles.dayHeaderText,
      colors.text.secondary,
    ],
  );

  const keyExtractor = useCallback(
    (item: DashboardDayItem) =>
      item.type === "dayHeader" ? `day-${item.dayKey}` : item.entry.id,
    [],
  );

  const goToRecord = useCallback(() => {
    router.push("/record");
  }, [router]);

  return (
    <AppScreenShell edges={["top", "left", "right"]} showHeader={false}>
      {/* Header - 固定在顶部 */}
      <View style={styles.header}>
        <View testID="dashboard-header">
          <Text style={[styles.title, { color: colors.text.primary }]}>
            {t("header.title")}
          </Text>
          <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
            {weatherEmptyReason != null
              ? formatLocaleDate(Date.now(), effectiveLocale)
              : `${formatLocaleDate(Date.now(), effectiveLocale)} · ${weatherAdvice}`}
          </Text>
        </View>
        <Avatar
          uri={user?.avatar}
          name={user?.name}
          size={40}
          onPress={() => router.push("/profile")}
          style={styles.avatar}
        />
        {/* App Preview：隐形触发，避免深链卸掉 Dashboard 导致滚动空跑 */}
        {__DEV__ ? (
          <Pressable
            testID="aso-scroll-trigger"
            accessibilityLabel="aso-scroll-trigger"
            onPress={() => {
              if (asoPulseRef.current) clearInterval(asoPulseRef.current);
              let n = 0;
              asoPulseRef.current = setInterval(() => {
                n += 1;
                setAsoFramePulse(n);
                if (n >= 90) {
                  if (asoPulseRef.current) {
                    clearInterval(asoPulseRef.current);
                    asoPulseRef.current = null;
                  }
                }
              }, 40);
              requestAsoDashboardScroll();
            }}
            // 放左上角，勿盖住右侧头像（否则 DEV 下点头像进不了 /profile）
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 56,
              height: 56,
              opacity: 0.03,
              zIndex: 20,
            }}
          />
        ) : null}
        {__DEV__ && asoFramePulse > 0 ? (
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: 0,
              bottom: 0,
              width: 2,
              height: 2,
              opacity: 0.04,
              backgroundColor:
                asoFramePulse % 2 === 0
                  ? colors.shadow.primary
                  : colors.text.inverse,
            }}
          />
        ) : null}
      </View>

      {/* Calm layer (D-05): title already in styles.header — WeatherStation above sticky filter */}
      <View style={styles.weatherSection}>
        <WeatherStation />
      </View>

      {/* Sticky secondary chrome (D-02) — outside FlashList, under the calm layer */}
      <View style={styles.listHeader}>
        <AppSegmentedControl
          segments={segmentItems}
          value={filter}
          onChange={handleFilterChange}
          testID="dashboard-filter"
          style={styles.segmentControl}
        />
      </View>

      {/* List — omit ListHeader when banner hidden; MVCP off; no key=filter remount */}
      <FlashList
        ref={listRef}
        style={styles.flashList}
        maintainVisibleContentPosition={{ disabled: true }}
        contentContainerStyle={[
          styles.flashListContent,
          {
            paddingBottom:
              (typeof styles.flashListContent.paddingBottom === "number"
                ? styles.flashListContent.paddingBottom
                : 0) + tabBarHeight,
          },
        ]}
        data={listItems}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        getItemType={getItemType}
        ListHeaderComponent={
          showRevisitBanner ? (
            <RevisitBanner
              entries={entries}
              onDismiss={dismissRevisitBanner}
            />
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View
              style={styles.emptyIconContainer}
              testID={`dashboard-empty-icon-${filter}`}
            >
              <EmptyFilterIcon size={48} color={colors.primaryLight} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text.primary }]}>
              {emptyStateContent.title}
            </Text>
            <Text style={[styles.emptyText, { color: colors.text.secondary }]}>
              {emptyStateContent.desc}
            </Text>
            {emptyStateContent.showButton && (
              <View style={styles.emptyCtaWrap}>
                <AppButton
                  variant="primary"
                  label={emptyStateContent.cta}
                  onPress={goToRecord}
                  accessibilityLabel={emptyStateContent.ctaA11y}
                  accessibilityHint={emptyStateContent.ctaHint}
                  testID="dashboard-empty-cta"
                />
              </View>
            )}
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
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
};

export default Dashboard;
