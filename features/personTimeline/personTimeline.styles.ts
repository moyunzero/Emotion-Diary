import { StyleSheet } from "react-native";
import { type ColorPalette, DESIGN_TOKENS } from "@/constants/colors";
import { FONT_WEIGHT } from "@/constants/spacing";
import { createStackScreenHeaderStyle } from "@/styles/stackScreenHeader";

/** Phase 14 UI-SPEC B spacing — multiples of 4 only */
const S = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  "2xl": 48,
} as const;

export function createPersonTimelineStyles(
  _width: number,
  height: number,
  colors: ColorPalette,
) {
  const PAGE_BG = colors.background.gradientStart;
  const PAGE_BG_END = colors.background.gradientEnd;
  const ACCENT = colors.primaryDark;
  const TEXT = colors.text.primary;
  const TEXT_SECONDARY = colors.text.secondary;
  const CARD = colors.background.primary;

  return StyleSheet.create({
    stackHeader: createStackScreenHeaderStyle(_width, height, colors),
    screenRoot: {
      flex: 1,
      backgroundColor: PAGE_BG,
    },
    screenContent: {
      flex: 1,
      backgroundColor: PAGE_BG,
    },
    listWrap: {
      flex: 1,
    },
    listContent: {
      paddingHorizontal: DESIGN_TOKENS.spacing.pageX,
      paddingBottom: S["2xl"],
    },
    hero: {
      alignItems: "center",
      justifyContent: "center",
      minHeight: 168,
      paddingTop: S.sm,
      paddingBottom: DESIGN_TOKENS.spacing.md,
      backgroundColor: PAGE_BG_END,
      marginHorizontal: -DESIGN_TOKENS.spacing.pageX,
      paddingHorizontal: DESIGN_TOKENS.spacing.pageX,
      marginBottom: DESIGN_TOKENS.spacing.md,
    },
    pot: {
      width: 56,
      height: 56,
      borderRadius: DESIGN_TOKENS.borderRadius.full,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: S.sm,
      borderWidth: 2,
      borderColor: "rgba(255,255,255,0.8)",
    },
    personName: {
      fontSize: 20,
      fontWeight: FONT_WEIGHT.semibold,
      lineHeight: 24,
      color: TEXT,
      textAlign: "center",
      marginBottom: S.sm,
      paddingHorizontal: S.md,
    },
    ribbon: {
      paddingHorizontal: S.md,
      paddingVertical: S.xs,
      borderRadius: DESIGN_TOKENS.borderRadius.full,
    },
    ribbonText: {
      fontSize: 12,
      fontWeight: "700",
      lineHeight: 16,
    },
    mentalMapSummary: {
      fontSize: 14,
      fontWeight: FONT_WEIGHT.semibold,
      lineHeight: 20,
      color: TEXT,
      textAlign: "center",
      marginTop: S.sm,
      maxWidth: 320,
    },
    wiltSubtitle: {
      fontSize: 14,
      fontWeight: "400",
      lineHeight: 20,
      color: TEXT_SECONDARY,
      textAlign: "center",
      marginTop: S.xs,
      maxWidth: 320,
    },
    temperaturePill: {
      marginTop: S.sm,
      paddingHorizontal: DESIGN_TOKENS.spacing.md,
      paddingVertical: DESIGN_TOKENS.spacing.sm,
      minHeight: 44,
      borderRadius: DESIGN_TOKENS.borderRadius.full,
      backgroundColor: CARD,
      borderWidth: 1,
      borderColor: colors.gray[100],
      alignItems: "center",
      justifyContent: "center",
    },
    temperaturePillText: {
      fontSize: 12,
      fontWeight: "700",
      lineHeight: 16,
      color: TEXT_SECONDARY,
    },
    metricStrip: {
      flexDirection: "row",
      backgroundColor: CARD,
      borderRadius: DESIGN_TOKENS.borderRadius.md,
      paddingVertical: S.md,
      paddingHorizontal: S.sm,
      marginBottom: S.lg,
      borderWidth: 1,
      borderColor: "rgba(253,164,175,0.2)",
    },
    metricCell: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      minHeight: 44,
    },
    metricDivider: {
      width: 1,
      backgroundColor: colors.gray[100],
      marginVertical: S.xs,
    },
    metricValue: {
      fontSize: 14,
      fontWeight: "400",
      lineHeight: 20,
      color: TEXT,
      textAlign: "center",
    },
    metricKey: {
      fontSize: 12,
      fontWeight: "700",
      lineHeight: 16,
      color: TEXT_SECONDARY,
      marginTop: 2,
      textAlign: "center",
    },
    sectionLabel: {
      fontSize: 12,
      fontWeight: "700",
      lineHeight: 16,
      color: TEXT_SECONDARY,
      letterSpacing: 0.6,
      marginBottom: S.sm,
      paddingHorizontal: 2,
    },
    /** Quiet scent CTA — accent brandPressed text, not stage colors (UI-SPEC). */
    scrollToDiaryCta: {
      alignSelf: "flex-start",
      minHeight: 44,
      justifyContent: "center",
      paddingVertical: S.xs,
      paddingHorizontal: 2,
      marginBottom: S.sm,
    },
    scrollToDiaryCtaText: {
      fontSize: 14,
      fontWeight: "400",
      lineHeight: 20,
      color: colors.brandPressed,
    },
    row: {
      flexDirection: "row",
      alignItems: "stretch",
    },
    spineCol: {
      width: 18,
      alignItems: "center",
      marginRight: S.xs,
    },
    spineLine: {
      position: "absolute",
      top: 0,
      bottom: 0,
      width: 2,
      backgroundColor: ACCENT,
      opacity: 0.55,
    },
    spineDot: {
      width: 10,
      height: 10,
      borderRadius: DESIGN_TOKENS.borderRadius.full,
      backgroundColor: ACCENT,
      borderWidth: 2,
      borderColor: CARD,
      marginTop: DESIGN_TOKENS.spacing.xl,
      zIndex: 1,
    },
    rowCard: {
      flex: 1,
      minWidth: 0,
    },
    empty: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: DESIGN_TOKENS.spacing.pageX,
      paddingVertical: S.xl,
      gap: S.sm,
    },
    emptyTitle: {
      fontSize: 16,
      fontWeight: "700",
      lineHeight: 20,
      color: TEXT,
      textAlign: "center",
    },
    emptyBody: {
      fontSize: 14,
      fontWeight: "400",
      lineHeight: 20,
      color: TEXT_SECONDARY,
      textAlign: "center",
      maxWidth: 280,
    },
    emptyCta: {
      marginTop: S.sm,
      minHeight: 44,
      paddingHorizontal: DESIGN_TOKENS.spacing.xl,
      paddingVertical: DESIGN_TOKENS.spacing.md,
      borderRadius: DESIGN_TOKENS.borderRadius.md,
      backgroundColor: ACCENT,
      alignItems: "center",
      justifyContent: "center",
    },
    emptyCtaText: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.text.inverse,
    },
  });
}
