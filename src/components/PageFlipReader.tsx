import React, { useCallback, useState } from 'react';
import { View, StyleSheet, Dimensions, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
  Easing,
  type SharedValue,
} from 'react-native-reanimated';
import {
  GestureDetector,
  Gesture,
} from 'react-native-gesture-handler';
import { Article } from '../types';
import { ThemeColors } from '../constants/colors';
import { BulletArticle } from './BulletArticle';

const { width } = Dimensions.get('window');
const FLIP_THRESHOLD = width * 0.25;
const SPRING_CONFIG = { damping: 18, stiffness: 200 };

interface PageFlipReaderProps {
  articles: Article[];
  initialIndex: number;
  colors: ThemeColors;
  isDark: boolean;
  onBack: () => void;
}

function FlipPage({
  article,
  colors,
  isDark,
  flipProgress,
  side,
}: {
  article: Article;
  colors: ThemeColors;
  isDark: boolean;
  flipProgress: SharedValue<number>;
  side: 'current' | 'next' | 'prev';
}) {
  const animStyle = useAnimatedStyle(() => {
    const p = flipProgress.value;

    if (side === 'current') {
      const rotateY = interpolate(p, [-1, 0, 1], [180, 0, -180], Extrapolation.CLAMP);
      const opacity = interpolate(Math.abs(p), [0, 0.5, 1], [1, 0.6, 0], Extrapolation.CLAMP);
      const translateX = interpolate(p, [-1, 0, 1], [width * 0.3, 0, -width * 0.3], Extrapolation.CLAMP);
      return {
        opacity,
        transform: [{ perspective: 1200 }, { translateX }, { rotateY: `${rotateY}deg` }],
      };
    }

    if (side === 'next') {
      const rotateY = interpolate(p, [0, -1], [90, 0], Extrapolation.CLAMP);
      const opacity = interpolate(p, [0, -0.3, -1], [0, 0.5, 1], Extrapolation.CLAMP);
      return {
        opacity,
        transform: [{ perspective: 1200 }, { rotateY: `${rotateY}deg` }],
        position: 'absolute' as const,
        top: 0, left: 0, right: 0, bottom: 0,
      };
    }

    const rotateY = interpolate(p, [0, 1], [-90, 0], Extrapolation.CLAMP);
    const opacity = interpolate(p, [0, 0.3, 1], [0, 0.5, 1], Extrapolation.CLAMP);
    return {
      opacity,
      transform: [{ perspective: 1200 }, { rotateY: `${rotateY}deg` }],
      position: 'absolute' as const,
      top: 0, left: 0, right: 0, bottom: 0,
    };
  });

  return (
    <Animated.View style={[styles.page, animStyle]}>
      <BulletArticle article={article} colors={colors} isDark={isDark} />
    </Animated.View>
  );
}

function PageDots({ total, current, colors }: { total: number; current: number; colors: ThemeColors }) {
  if (total <= 1) return null;
  const visible = Math.min(total, 7);
  const startIndex = Math.max(0, Math.min(current - 3, total - visible));
  return (
    <View style={styles.dots}>
      {Array.from({ length: visible }).map((_, i) => {
        const isActive = (startIndex + i) === current;
        return (
          <View
            key={i}
            style={[styles.dot, {
              backgroundColor: isActive ? colors.accent : colors.textSecondary,
              width: isActive ? 16 : 6,
            }]}
          />
        );
      })}
    </View>
  );
}

export function PageFlipReader({ articles, initialIndex, colors, isDark, onBack }: PageFlipReaderProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [nextIndex, setNextIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState<'left' | 'right' | null>(null);

  const flipProgress = useSharedValue(0);
  const isAnimating = useSharedValue(false);

  const commitFlip = useCallback((toIndex: number) => {
    setCurrentIndex(toIndex);
    setNextIndex(null);
    setDirection(null);
  }, []);

  const snapBack = useCallback(() => {
    setNextIndex(null);
    setDirection(null);
  }, []);

  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .onUpdate((e) => {
      if (isAnimating.value) return;
      const clamped = Math.max(-1, Math.min(1, e.translationX / (width * 0.6)));
      if (clamped < 0 && currentIndex >= articles.length - 1) return;
      if (clamped > 0 && currentIndex <= 0) return;

      if (clamped < 0 && nextIndex === null) {
        runOnJS(setNextIndex)(currentIndex + 1);
        runOnJS(setDirection)('left');
      } else if (clamped > 0 && nextIndex === null) {
        runOnJS(setNextIndex)(currentIndex - 1);
        runOnJS(setDirection)('right');
      }
      flipProgress.value = clamped;
    })
    .onEnd((e) => {
      if (isAnimating.value) return;
      const dx = e.translationX;
      const vel = e.velocityX;
      const shouldLeft  = (dx < -FLIP_THRESHOLD || (dx < -20 && vel < -600)) && currentIndex < articles.length - 1;
      const shouldRight = (dx >  FLIP_THRESHOLD || (dx >  20 && vel >  600)) && currentIndex > 0;

      if (shouldLeft) {
        isAnimating.value = true;
        const target = currentIndex + 1;
        flipProgress.value = withTiming(-1, { duration: 380, easing: Easing.out(Easing.cubic) }, () => {
          runOnJS(commitFlip)(target);
          flipProgress.value = 0;
          isAnimating.value = false;
        });
      } else if (shouldRight) {
        isAnimating.value = true;
        const target = currentIndex - 1;
        flipProgress.value = withTiming(1, { duration: 380, easing: Easing.out(Easing.cubic) }, () => {
          runOnJS(commitFlip)(target);
          flipProgress.value = 0;
          isAnimating.value = false;
        });
      } else {
        flipProgress.value = withSpring(0, SPRING_CONFIG, () => {
          runOnJS(snapBack)();
        });
      }
    });

  const currentArticle = articles[currentIndex];
  const adjacentArticle = nextIndex !== null ? articles[nextIndex] : null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <GestureDetector gesture={pan}>
        <View style={styles.viewport}>
          {currentArticle && (
            <FlipPage article={currentArticle} colors={colors} isDark={isDark}
              flipProgress={flipProgress} side="current" />
          )}
          {adjacentArticle && direction === 'left' && (
            <FlipPage article={adjacentArticle} colors={colors} isDark={isDark}
              flipProgress={flipProgress} side="next" />
          )}
          {adjacentArticle && direction === 'right' && (
            <FlipPage article={adjacentArticle} colors={colors} isDark={isDark}
              flipProgress={flipProgress} side="prev" />
          )}
        </View>
      </GestureDetector>

      <View style={[styles.navbar, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <View style={styles.navHint}>
          {currentIndex > 0 && (
            <Text style={[styles.navHintText, { color: colors.textSecondary }]}>← Prev</Text>
          )}
        </View>
        <PageDots total={articles.length} current={currentIndex} colors={colors} />
        <View style={styles.navHint}>
          {currentIndex < articles.length - 1 && (
            <Text style={[styles.navHintText, { color: colors.textSecondary }]}>Next →</Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  viewport: { flex: 1, overflow: 'hidden' },
  page: { flex: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 10 },
  navbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12, borderTopWidth: 1 },
  navHint: { width: 50 },
  navHintText: { fontSize: 12, fontWeight: '700' },
  dots: { flexDirection: 'row', gap: 5, alignItems: 'center' },
  dot: { height: 6, borderRadius: 3 },
});
