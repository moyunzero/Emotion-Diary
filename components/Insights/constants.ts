import {
  COLORS_LIGHT,
  type ColorPalette,
} from '../../constants/colors';

export type InsightsColors = {
  readonly primary: string;
  readonly secondary: string;
  readonly accent: string;
  readonly bgStart: string;
  readonly bgEnd: string;
  readonly text: string;
  readonly textSecondary: string;
  readonly cardBg: string;
  /** Bloom / transient revive accent (ritual.resolve). */
  readonly bloomingColor: string;
  /** Mid-growth light-map for sprout/seedling/bud (ritual.burn). */
  readonly growingColor: string;
  /**
   * Dormant seed chrome (soft sand) — former need-water field; no watering role.
   * Seed presentation still light-maps via growingColor at call sites (D-16).
   */
  readonly dormantSeedColor: string;
  /** Wilt dust — distinguishable from seed/empty (D-16 / UI-SPEC). */
  readonly wiltDustColor: string;
  /** Empty pot chrome — gray.400; never wilt (D-03). */
  readonly emptyPotColor: string;
};

/** Light wilt dust `#8A6A62`; night paired dusty mauve for contrast on plum. */
const WILT_DUST_LIGHT = '#8A6A62';
const WILT_DUST_NIGHT = '#B8958C';

/** Runtime palette for on-screen Insights UI (NIGHT-02 / Pattern 4). */
export function getInsightsColors(colors: ColorPalette): InsightsColors {
  const night = colors.bg.toLowerCase() !== COLORS_LIGHT.bg.toLowerCase();
  return {
    primary: colors.brand,
    secondary: colors.brand,
    accent: colors.brandPressed,
    bgStart: colors.bg,
    bgEnd: colors.surface2,
    text: colors.text.primary,
    textSecondary: colors.text.secondary,
    cardBg: colors.surface,
    bloomingColor: colors.ritual.resolve,
    growingColor: colors.ritual.burn,
    dormantSeedColor: '#B8956A',
    wiltDustColor: night ? WILT_DUST_NIGHT : WILT_DUST_LIGHT,
    emptyPotColor: colors.gray[400],
  };
}

/** Light-only alias for share/export capture paths (D-06 KNOWN_EXCEPTIONS). */
export const INSIGHTS_COLORS: InsightsColors = getInsightsColors(COLORS_LIGHT);
