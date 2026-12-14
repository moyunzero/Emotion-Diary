import {
  CloudOff,
  Flower2,
  Leaf,
  Sprout,
  Sun,
  TreeDeciduous,
} from 'lucide-react-native';
import type { TFunction } from 'i18next';
import React from 'react';
import type { ColorPalette } from '@/constants/colors';
import { MOOD_CONFIG } from '../../constants';
import {
  growthStageFromRate,
  resolveGardenPresentation,
  type GardenPresentationId,
  type GrowthStageId,
} from '../../shared/garden/growthStage';
import { getMondayWeekRangeContaining } from '../../shared/time-range';
import { MoodLevel } from '../../types';
import { getMoodIcon } from '../../utils/moodIconUtils';

type StageIcon =
  | typeof Flower2
  | typeof TreeDeciduous
  | typeof Leaf
  | typeof Sprout
  | typeof CloudOff;

const GROWTH_STAGE_ICONS: Record<GrowthStageId, StageIcon> = {
  bloom: Flower2,
  bud: TreeDeciduous,
  seedling: Leaf,
  sprout: Sprout,
  seed: Sprout,
};

const PRESENTATION_ICONS: Record<GardenPresentationId, StageIcon> = {
  ...GROWTH_STAGE_ICONS,
  wilt: CloudOff,
  empty: Sprout,
};

export type GardenPresentationPalette = {
  bloomingColor: string;
  growingColor: string;
  seedColor: string;
  wiltDustColor: string;
  emptyPotColor: string;
};

type InsightsT = TFunction<'insights'>;

// 获取本周的日期范围
export const getWeekDates = () => {
  const { startMs } = getMondayWeekRangeContaining(new Date());
  const monday = new Date(startMs);

  const dates = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    dates.push(date);
  }
  return dates;
};

// 获取星期几的本地化名称
export const getWeekdayName = (date: Date, t: InsightsT) => {
  return t(`utils.weekdays.${date.getDay()}` as 'utils.weekdays.0');
};

// 判断是否是今天
export const isToday = (date: Date) => {
  const today = new Date();
  return date.toDateString() === today.toDateString();
};

// 获取情绪等级对应的天气图标
export const getMoodWeatherIcon = (
  level: MoodLevel | null,
  size: number,
  colors: ColorPalette,
): React.ReactElement => {
  if (level === null) return <Sprout size={size} color={colors.gray[300]} />;
  
  const config = MOOD_CONFIG[level];
  
  if (config) {
    const levelKey = `level${config.level}` as keyof ColorPalette["mood"]["icon"];
    return getMoodIcon(config.iconName, colors.mood.icon[levelKey], size);
  }
  
  // 默认值
  return <Sun size={size} color={colors.weather.sunny.icon} />;
};

// 获取情绪等级对应的花朵状态文案
export const getMoodFlowerStatus = (level: number | null, t: InsightsT) => {
  if (level === null) {
    return t('utils.flowerStatus.seed');
  }
  const key = String(level) as '1' | '2' | '3' | '4' | '5';
  if (key in { '1': 1, '2': 1, '3': 1, '4': 1, '5': 1 }) {
    return t(`utils.flowerStatus.${key}`);
  }
  return t('utils.flowerStatus.seed');
};

// 获取花盆状态
export const getFlowerPotStatus = (
  resolveRate: number,
  colors: {
    bloomingColor: string;
    growingColor: string;
    needWaterColor: string;
  },
  t: InsightsT,
) => {
  if (resolveRate >= 0.7) {
    return {
      status: 'blooming',
      label: t('utils.potStatus.blooming'),
      color: colors.bloomingColor,
    };
  } else if (resolveRate >= 0.3) {
    return {
      status: 'growing',
      label: t('utils.potStatus.growing'),
      color: colors.growingColor,
    };
  } else {
    return {
      status: 'needWater',
      label: t('utils.potStatus.needWater'),
      color: colors.needWaterColor,
    };
  }
};

// 获取成长阶段（stage id 来自 shared/garden；label/icon 留在 UI）
export const getGrowthStage = (rate: number, t: InsightsT) => {
  const stage = growthStageFromRate(rate);
  return {
    stage,
    label: t(`utils.growthStage.${stage}`),
    icon: GROWTH_STAGE_ICONS[stage],
  };
};

function colorForPresentation(
  presentation: GardenPresentationId,
  colors: GardenPresentationPalette,
): string {
  switch (presentation) {
    case 'bloom':
      return colors.bloomingColor;
    case 'bud':
    case 'seedling':
    case 'sprout':
      return colors.growingColor;
    case 'seed':
      return colors.seedColor;
    case 'wilt':
      return colors.wiltDustColor;
    case 'empty':
      return colors.emptyPotColor;
  }
}

function labelForPresentation(
  presentation: GardenPresentationId,
  t: InsightsT,
): string {
  if (presentation === 'wilt' || presentation === 'empty') {
    return t(`utils.presentation.${presentation}`);
  }
  return t(`utils.growthStage.${presentation}`);
}

/**
 * Thin UI wrapper over resolveGardenPresentation — i18n + icon + color only.
 * Zero rate-threshold math here (D-14 / STAGE-01).
 */
export function getGardenPresentationView(
  input: {
    resolveRate: number;
    entryCount: number;
    previousPresentation?: GardenPresentationId | null;
  },
  colors: GardenPresentationPalette,
  t: InsightsT,
) {
  const resolved = resolveGardenPresentation(input);
  const { presentation, engineStage, leftWilt } = resolved;
  return {
    presentation,
    engineStage,
    leftWilt,
    label: labelForPresentation(presentation, t),
    reviveLabel: t('utils.presentation.revive'),
    icon: PRESENTATION_ICONS[presentation],
    color: colorForPresentation(presentation, colors),
  };
}
