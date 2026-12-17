import { DESIGN_TOKENS } from '@/constants/colors';
import { FONT_WEIGHT } from '@/constants/spacing';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { useResponsiveStyles } from '@/hooks/useResponsiveStyles';
import { useThemeStyles } from '@/hooks/useThemeStyles';
import { resolvePeopleLabel } from '@/i18n/resolvePresetLabel';
import {
  aggregateForPerson,
  listDistinctPeople,
} from '@/shared/entries/personQueries';
import type { GardenPresentationId } from '@/shared/garden/growthStage';
import { type Href, useRouter } from 'expo-router';
import { Droplets, Sprout } from 'lucide-react-native';
import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MoodEntry } from '../../types';
import { AppButton } from '../ui/AppButton';
import { getInsightsColors } from './constants';
import { buildRelationshipPotA11yLabel } from './relationshipPotA11y';
import { getGardenPresentationView } from './utils';

interface RelationshipGardenProps {
  readonly entries: MoodEntry[];
}

/** Transient 回春 duration (D-06 / UI-SPEC): 6 seconds. */
const REVIVE_LABEL_MS = 6000;

const RelationshipGardenComponent: React.FC<RelationshipGardenProps> = ({ entries }) => {
  const { t } = useTranslation('insights');
  const router = useRouter();
  const reduceMotion = useReduceMotion();
  const { padding, fontSize, spacing, borderRadius, layout } = useResponsiveStyles();
  const { colors } = useThemeStyles();
  const insightsColors = useMemo(
    () => getInsightsColors(colors),
    [colors],
  );

  /** Caller-owned hysteresis memory per pot (D-15); remount clears dead-zone memory. */
  const [previousByPerson, setPreviousByPerson] = useState<
    Record<string, GardenPresentationId>
  >({});
  /** Persons currently showing transient 回春 on the badge slot. */
  const [reviveByPerson, setReviveByPerson] = useState<Record<string, boolean>>(
    {},
  );
  const reviveTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>(
    {},
  );

  useEffect(() => {
    const timers = reviveTimersRef.current;
    return () => {
      for (const id of Object.keys(timers)) {
        clearTimeout(timers[id]);
        delete timers[id];
      }
    };
  }, []);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          backgroundColor: insightsColors.cardBg,
          marginBottom: spacing.cardGap,
          padding: padding.card,
          borderRadius: borderRadius.card,
          shadowColor: colors.shadow.primary,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
          elevation: 2,
        },
        header: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          marginBottom: 4,
        },
        title: {
          fontSize: fontSize.cardTitle,
          fontWeight: 'bold',
          color: insightsColors.text,
        },
        subtitle: {
          fontSize: fontSize.small,
          color: insightsColors.textSecondary,
          marginBottom: spacing.component,
          marginLeft: 28,
        },
        potsContainer: {
          flexDirection: 'row',
          flexWrap: 'wrap',
          // flex-start + gap: odd last pot stays left (no hollow right cell).
          justifyContent: 'flex-start',
          columnGap: layout.gridGap,
          rowGap: layout.gridGap + 4,
        },
        potItem: {
          alignItems: 'center',
          // 2-col with columnGap: ~50% minus half gap via flexBasis.
          width: '47%',
          flexGrow: 0,
          flexShrink: 0,
          minWidth: 120,
          minHeight: 44,
          borderRadius: borderRadius.card,
          paddingVertical: 4,
        },
        potItemPressed: {
          backgroundColor: insightsColors.wiltDustColor + '14',
        },
        pot: {
          width: 40,
          height: 40,
          borderRadius: DESIGN_TOKENS.borderRadius.full,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: DESIGN_TOKENS.spacing.sm,
        },
        personName: {
          fontSize: DESIGN_TOKENS.fontSize.lg,
          fontWeight: FONT_WEIGHT.semibold,
          color: insightsColors.text,
          marginBottom: DESIGN_TOKENS.spacing.xs,
          textAlign: 'center',
        },
        statusBadge: {
          paddingHorizontal: 6,
          paddingVertical: 2,
          borderRadius: DESIGN_TOKENS.borderRadius.sm,
          marginBottom: DESIGN_TOKENS.spacing.xs,
          maxWidth: '100%',
          alignSelf: 'stretch',
          alignItems: 'center',
        },
        statusText: {
          fontSize: DESIGN_TOKENS.fontSize.xs,
          fontWeight: FONT_WEIGHT.normal,
          textAlign: 'center',
        },
        emptyContainer: {
          alignItems: 'center',
          paddingVertical: 24,
        },
        emptyText: {
          fontSize: fontSize.body,
          color: insightsColors.textSecondary,
          marginTop: 12,
        },
        emptySubtext: {
          fontSize: fontSize.small,
          color: colors.gray[400],
          marginTop: 4,
        },
        emptyCtaWrap: {
          marginTop: 12,
          alignSelf: 'stretch',
        },
      }),
    [colors, padding, fontSize, spacing, borderRadius, layout, insightsColors]
  );

  // Phase 13 helpers — soft-delete / person contract; sort by latest activity (D-21)
  // Phase 28: include entryCount for wilt history gate (D-04)
  const relationshipData = useMemo(() => {
    return listDistinctPeople(entries)
      .map((name) => {
        const agg = aggregateForPerson(entries, name);
        return {
          name,
          resolveRate: agg.resolveRate,
          entryCount: agg.entryCount,
          latestTimestamp: agg.latestTimestamp,
        };
      })
      .sort(
        (a, b) => (b.latestTimestamp ?? 0) - (a.latestTimestamp ?? 0),
      );
  }, [entries]);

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

  const potViews = useMemo(() => {
    return relationshipData.map((person) => {
      const view = getGardenPresentationView(
        {
          resolveRate: person.resolveRate,
          entryCount: person.entryCount,
          previousPresentation: previousByPerson[person.name] ?? null,
        },
        presentationPalette,
        t,
      );
      return { person, view };
    });
  }, [relationshipData, previousByPerson, presentationPalette, t]);

  // Sync hysteresis memory + start transient 回春 when leaving wilt (D-06/D-15)
  useEffect(() => {
    setPreviousByPerson((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const { person, view } of potViews) {
        if (next[person.name] !== view.presentation) {
          next[person.name] = view.presentation;
          changed = true;
        }
      }
      return changed ? next : prev;
    });

    for (const { person, view } of potViews) {
      if (!view.leftWilt) continue;
      const name = person.name;
      setReviveByPerson((s) => (s[name] ? s : { ...s, [name]: true }));
      if (reviveTimersRef.current[name]) {
        clearTimeout(reviveTimersRef.current[name]);
      }
      reviveTimersRef.current[name] = setTimeout(() => {
        setReviveByPerson((s) => {
          if (!s[name]) return s;
          const n = { ...s };
          delete n[name];
          return n;
        });
        delete reviveTimersRef.current[name];
      }, REVIVE_LABEL_MS);
    }
  }, [potViews]);

  if (relationshipData.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Droplets size={20} color={insightsColors.accent} />
          <Text style={styles.title}>{t('relationship.title')}</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Sprout size={40} color={colors.gray[300]} />
          <Text style={styles.emptyText}>{t('relationship.empty.title')}</Text>
          <Text style={styles.emptySubtext}>{t('relationship.empty.hint')}</Text>
          <View style={styles.emptyCtaWrap}>
            <AppButton
              variant="primary"
              label={t('relationship.empty.cta')}
              onPress={() => router.push('/record')}
              accessibilityLabel={t('relationship.empty.ctaA11y')}
              testID="relationship-garden-empty-cta"
            />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Droplets size={20} color={insightsColors.accent} />
        <Text style={styles.title}>{t('relationship.title')}</Text>
      </View>
      <Text style={styles.subtitle}>{t('relationship.subtitle')}</Text>
      
      <View style={styles.potsContainer}>
        {potViews.map(({ person, view }) => {
          const showingRevive = Boolean(reviveByPerson[person.name]);
          const badgeLabel = showingRevive ? view.reviveLabel : view.label;
          const badgeColor = showingRevive
            ? insightsColors.bloomingColor
            : view.color;
          const Icon = view.icon;
          const displayName = resolvePeopleLabel(person.name);
          // Soft opacity wash on revive; reduce-motion → plain text swap (no scale)
          const badgeOpacity = showingRevive && !reduceMotion ? 0.92 : 1;
          return (
            <Pressable
              key={person.name}
              style={({ pressed }) => [
                styles.potItem,
                pressed && styles.potItemPressed,
              ]}
              onPress={() =>
                // Typed routes lag until Metro regenerates .expo/types (gitignored)
                router.push({
                  pathname: '/person-timeline',
                  params: { person: person.name },
                } as unknown as Href)
              }
              accessibilityRole="button"
              accessibilityLabel={buildRelationshipPotA11yLabel(
                displayName,
                badgeLabel,
              )}
              accessibilityHint={t('relationship.potA11yHint', { name: displayName })}
              testID={`relationship-garden-pot-${person.name}`}
            >
              {/* 花盆图标 — presentation SSoT (STAGE-01); no Droplets on stage chrome */}
              <View style={[styles.pot, { backgroundColor: badgeColor + '30' }]}>
                <Icon size={18} color={badgeColor} />
              </View>
              {/* 人名 */}
              <Text style={styles.personName} numberOfLines={1}>
                {displayName}
              </Text>
              {/* 生长态 / 短暂回春标签（无 CTA、无 haptics — D-02/D-06） */}
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: badgeColor + '18',
                    opacity: badgeOpacity,
                  },
                ]}
              >
                <Text
                  style={[styles.statusText, { color: badgeColor }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                >
                  {badgeLabel}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

export const RelationshipGarden = memo(RelationshipGardenComponent);
