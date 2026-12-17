import { Loader2, Mic, RefreshCw, Share2 } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useResponsiveStyles } from '@/hooks/useResponsiveStyles';
import { useThemeStyles } from '@/hooks/useThemeStyles';
import { formatLocaleDate } from '@/shared/formatting';
import { useAppStore } from '../../store/useAppStore';
import { DESIGN_TOKENS } from '@/constants/colors';
import { AppButton } from '@/components/ui/AppButton';
import { AppSegmentedControl } from '@/components/ui/AppSegmentedControl';

/**
 * Emotion podcast card — AI-generated mood recap
 * 生成并展示AI生成的情绪回顾文案
 */
const EmotionPodcast: React.FC = () => {
  const { t } = useTranslation('ai');
  const { padding, fontSize, borderRadius } = useResponsiveStyles();
  const { colors } = useThemeStyles();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          backgroundColor: colors.background.primary,
          borderRadius: borderRadius.large,
          padding: padding.card,
          marginBottom: 16,
          shadowColor: colors.shadow.primary,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
          elevation: 2,
        },
        header: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: DESIGN_TOKENS.spacing.sm,
          marginBottom: 4,
        },
        title: {
          fontSize: fontSize.cardTitle,
          fontWeight: 'bold',
          color: colors.text.primary,
        },
        subtitle: {
          fontSize: fontSize.small,
          color: colors.text.secondary,
          marginBottom: DESIGN_TOKENS.spacing.lg,
          marginLeft: 34,
        },
        periodSelector: {
          marginBottom: DESIGN_TOKENS.spacing.lg,
        },
        podcastCard: {
          backgroundColor: colors.background.secondary,
          borderRadius: DESIGN_TOKENS.borderRadius.md,
          padding: 16,
        },
        podcastHeader: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
        },
        podcastHeaderLeft: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        },
        podcastPeriod: {
          fontSize: fontSize.body,
          fontWeight: '600',
          color: colors.text.primary,
        },
        podcastActions: {
          flexDirection: 'row',
          gap: 8,
        },
        actionButton: {
          padding: 6,
          borderRadius: DESIGN_TOKENS.borderRadius.sm,
          backgroundColor: colors.background.primary,
        },
        podcastContent: {
          maxHeight: 200,
          marginBottom: 12,
        },
        podcastText: {
          fontSize: fontSize.body,
          lineHeight: 24,
          color: colors.text.secondary,
        },
        podcastFooter: {
          fontSize: fontSize.small,
          color: colors.text.tertiary,
          textAlign: 'right',
        },
      }),
    [colors, padding, fontSize, borderRadius],
  );

  const { emotionPodcast, generatePodcast, effectiveLocale } = useAppStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month'>('week');

  const periodLabel =
    selectedPeriod === 'week'
      ? t('podcast.ui.periodWeek')
      : t('podcast.ui.periodMonth');

  const periodReviewLabel =
    emotionPodcast?.period === 'week'
      ? t('podcast.ui.periodReviewWeek')
      : t('podcast.ui.periodReviewMonth');

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      await generatePodcast(selectedPeriod);
    } catch (error) {
      Alert.alert(
        t('alerts.podcastGenerateFailed.title', { ns: 'system' }),
        t('alerts.podcastGenerateFailed.message', { ns: 'system' }),
      );
      console.error('生成播客失败:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleShare = async () => {
    if (!emotionPodcast?.content) return;

    try {
      await Share.share({
        message: `${t('podcast.ui.shareMessagePrefix')}${emotionPodcast.content}${t('podcast.ui.shareMessageSuffix')}`,
        title: t('podcast.ui.shareTitle'),
      });
    } catch (error) {
      console.error('分享失败:', error);
    }
  };

  const handleRegenerate = async () => {
    await handleGenerate();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Mic size={24} color={colors.primary} />
        <Text style={styles.title}>{t('podcast.ui.title')}</Text>
      </View>
      <Text style={styles.subtitle}>{t('podcast.ui.subtitle')}</Text>

      {!emotionPodcast && (
        <AppSegmentedControl
          segments={[
            { value: 'week' as const, label: t('podcast.ui.periodWeek') },
            { value: 'month' as const, label: t('podcast.ui.periodMonth') },
          ]}
          value={selectedPeriod}
          onChange={setSelectedPeriod}
          testID="emotion-podcast-period"
          style={styles.periodSelector}
        />
      )}

      {!emotionPodcast ? (
        <AppButton
          label={t('podcast.ui.generateButton', { period: periodLabel })}
          onPress={handleGenerate}
          loading={isGenerating}
          loadingLabel={t('podcast.ui.generating')}
          variant="primary"
          fullWidth
          testID="emotion-podcast-generate"
        />
      ) : (
        <View style={styles.podcastCard}>
          <View style={styles.podcastHeader}>
            <View style={styles.podcastHeaderLeft}>
              <Mic size={20} color={colors.primary} />
              <Text style={styles.podcastPeriod}>{periodReviewLabel}</Text>
            </View>
            <View style={styles.podcastActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleRegenerate}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <Loader2 size={18} color={colors.text.secondary} />
                ) : (
                  <RefreshCw size={18} color={colors.text.secondary} />
                )}
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
                <Share2 size={18} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView style={styles.podcastContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.podcastText}>{emotionPodcast.content}</Text>
          </ScrollView>

          <Text style={styles.podcastFooter}>
            {formatLocaleDate(emotionPodcast.generatedAt, effectiveLocale, 'medium')}
          </Text>
        </View>
      )}
    </View>
  );
};

export default EmotionPodcast;
