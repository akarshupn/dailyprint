import React from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  Image,
  StyleSheet,
  Dimensions,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';
import { Article } from '../types';
import { ThemeColors } from '../constants/colors';
import { Icon } from './Icon';
import { T } from '../hooks/useFonts';

const { width } = Dimensions.get('window');

interface HeroCardProps {
  article: Article;
  onPress: () => void;
  colors: ThemeColors;
  variant?: 'large' | 'medium' | 'small';
  index?: number;
}

function formatTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return `${Math.floor(diff / 60000)}m ago`;
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function HeroCard({ article, onPress, colors, variant = 'medium', index = 0 }: HeroCardProps) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const isLarge = variant === 'large';
  const isSmall = variant === 'small';

  return (
    <Animated.View style={[animStyle, isLarge ? styles.largeWrapper : isSmall ? styles.smallWrapper : styles.mediumWrapper]}>
      <TouchableOpacity
        activeOpacity={1}
        onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.975, { damping: 20 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 20 }); }}
        style={[styles.card, { backgroundColor: colors.cardBg, borderColor: colors.border }]}
      >
        {/* Image — large and medium only */}
        {article.urlToImage && !isSmall && (
          <Image
            source={{ uri: article.urlToImage }}
            style={[styles.image, isLarge ? styles.imageLarge : styles.imageMedium]}
            resizeMode="cover"
          />
        )}

        <View style={[styles.body, isSmall && styles.bodyRow]}>
          {/* Small card: thumb on right */}
          {isSmall && article.urlToImage && (
            <View style={{ flex: 1 }}>
              <Text style={[styles.source, { color: colors.accent }, T.bold]} numberOfLines={1}>
                {article.source.name}
              </Text>
              <Text style={[styles.headlineSmall, { color: colors.text }, T.medium]} numberOfLines={3}>
                {article.title}
              </Text>
              <View style={styles.metaRow}>
                <Icon name="clock" size={11} color={colors.textSecondary} strokeWidth={1.5} />
                <Text style={[styles.time, { color: colors.textSecondary }, T.regular]}>
                  {formatTime(article.publishedAt)}
                </Text>
              </View>
            </View>
          )}
          {isSmall && article.urlToImage && (
            <Image source={{ uri: article.urlToImage }} style={styles.thumbSmall} resizeMode="cover" />
          )}

          {/* Large / medium layout */}
          {!isSmall && (
            <>
              <View style={styles.topMeta}>
                <Text style={[styles.source, { color: colors.accent }, T.bold]} numberOfLines={1}>
                  {article.source.name}
                </Text>
                <View style={styles.metaRow}>
                  <Icon name="clock" size={11} color={colors.textSecondary} strokeWidth={1.5} />
                  <Text style={[styles.time, { color: colors.textSecondary }, T.regular]}>
                    {formatTime(article.publishedAt)}
                  </Text>
                </View>
              </View>

              <Text
                style={[
                  { color: colors.text },
                  isLarge ? [styles.headlineLarge, T.display] : [styles.headlineMedium, T.medium],
                ]}
                numberOfLines={isLarge ? 4 : 3}
              >
                {article.title}
              </Text>

              {isLarge && article.description && (
                <Text style={[styles.description, { color: colors.textSecondary }, T.regular]} numberOfLines={2}>
                  {article.description}
                </Text>
              )}

              <View style={[styles.readRow, { borderTopColor: colors.border }]}>
                <Text style={[styles.readText, { color: colors.textSecondary }, T.regular]}>
                  {article.readTimeMinutes ?? 3} min read
                </Text>
                <Icon name="chevronRight" size={14} color={colors.textSecondary} strokeWidth={2} />
              </View>
            </>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  largeWrapper:  { marginBottom: 24 },
  mediumWrapper: { width: (width - 52) / 2, marginBottom: 16 },
  smallWrapper:  { marginBottom: 0 },

  card: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
  },

  image: { width: '100%' },
  imageLarge:  { height: 210 },
  imageMedium: { height: 120 },

  body:    { padding: 16 },
  bodyRow: { padding: 16, flexDirection: 'row', gap: 14, alignItems: 'center' },

  topMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },

  source:  { fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase' },
  time:    { fontSize: 11 },

  headlineLarge:  { fontSize: 22, lineHeight: 30, marginBottom: 10 },
  headlineMedium: { fontSize: 14, lineHeight: 20, marginBottom: 10 },
  headlineSmall:  { fontSize: 14, lineHeight: 20, marginBottom: 8 },

  description: { fontSize: 13, lineHeight: 20, marginBottom: 12 },

  readRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    marginTop: 4,
    borderTopWidth: 1,
  },
  readText: { fontSize: 11 },

  thumbSmall: { width: 76, height: 76, borderRadius: 10, flexShrink: 0 },
});
