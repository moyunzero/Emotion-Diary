/**
 * FlashList-safe left-swipe host (G-35-1).
 *
 * RNGH ReanimatedSwipeable hardcodes hidden overflow (+ absoluteFill action
 * layers). Inside FlashList 2 absolute recycled cells that rounded/rect clip
 * path goes stale mid-scroll — card body vanishes while layout remains.
 *
 * This host never sets hidden overflow or borderRadius. Actions sit in an
 * absolute right underlay without clipping the translating children.
 */

import React, { useCallback, useMemo } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const ACTION_WIDTH = 144; // 72+72 resolve/burn
const OPEN_X = -ACTION_WIDTH;
const SPRING = { damping: 20, stiffness: 200 };

export type ClipSafeSwipeRowProps = {
  children: React.ReactNode;
  renderRightActions: (close: () => void) => React.ReactNode;
  /** Extra style on the outer host (must not set overflow:hidden). */
  style?: StyleProp<ViewStyle>;
};

export function ClipSafeSwipeRow({
  children,
  renderRightActions,
  style,
}: ClipSafeSwipeRowProps) {
  const translateX = useSharedValue(0);
  const dragStartX = useSharedValue(0);

  const close = useCallback(() => {
    translateX.value = withSpring(0, SPRING);
  }, [translateX]);

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-24, 24])
        .failOffsetY([-12, 12])
        .onBegin(() => {
          dragStartX.value = translateX.value;
        })
        .onUpdate((e) => {
          const next = Math.min(0, Math.max(OPEN_X, dragStartX.value + e.translationX));
          translateX.value = next;
        })
        .onEnd((e) => {
          const shouldOpen =
            translateX.value < OPEN_X / 2 || e.velocityX < -400;
          translateX.value = withSpring(shouldOpen ? OPEN_X : 0, SPRING);
        }),
    [dragStartX, translateX],
  );

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const underlayStyle = useAnimatedStyle(() => ({
    opacity: translateX.value < -4 ? 1 : 0,
  }));

  return (
    <View style={[styles.host, style]} collapsable={false}>
      <Animated.View
        pointerEvents="box-none"
        style={[styles.underlay, underlayStyle]}
      >
        {renderRightActions(close)}
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View style={contentStyle} collapsable={false}>
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: "relative",
    overflow: "visible",
  },
  underlay: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },
});
