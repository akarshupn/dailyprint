import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated as RNAnimated,
} from 'react-native';
import { Article } from '../types';
import { ThemeColors } from '../constants/colors';
import { Icon } from './Icon';
import { T } from '../hooks/useFonts';

interface HeadlinesTickerProps {
  articles: Article[];
  colors: ThemeColors;
  onPress: (id: string) => void;
}

function formatTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return `${Math.floor(diff / 60000)}m`;
  return `${h}h`;
}

export function HeadlinesTicker({ articles, colors, onPress }: HeadlinesTickerProps) {
  const top5 = articles.slice(0, 5);
  if (!top5.length) return null;

  return (
    <View style={[styles.container, { borderColor: colors.border }]}>
      {/* Label */}
      <View style={[styles.label, { backgroundColor: colors.text }]}>
        <Icon name="trendingUp" size={12} color={colors.background} strokeWidth={2.5} />
        <Text style={[styles.labelText, { color: colors.background }, T.bold]}>TODAY</Text>
      </View>

      {/* Horizontal scroll of headlines */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {top5.map((article, i) => (
          <TouchableOpacity
            key={article.id}
            onPress={() => onPress(article.id)}
            activeOpacity={0.7}
            style={[
              styles.item,
              { borderRightColor: colors.border },
              i === top5.length - 1 && { borderRightWidth: 0 },
            ]}
          >
            <View style={styles.itemInner}>
              <Text style={[styles.itemNum, { color: colors.accent }, T.bold]}>
                {String(i + 1).padStart(2, '0')}
              </Text>
              <View style={styles.itemText}>
                <Text
                  style={[styles.itemHeadline, { color: colors.text }, T.medium]}
                  numberOfLines={2}
                >
                  {article.title}
                </Text>
                <View style={styles.itemMeta}>
                  <Text style={[styles.itemSource, { color: colors.accent }, T.bold]}>
                    {article.source.name}
                  </Text>
                  <Text style={[styles.itemTime, { color: colors.textSecondary }, T.regular]}>
                    · {formatTime(article.publishedAt)} ago
                  </Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginBottom: 28,
  },
  label: {
    paddingHorizontal: 10,
    paddingVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    minWidth: 52,
  },
  labelText: {
    fontSize: 8,
    letterSpacing: 1.5,
    transform: [{ rotate: '-90deg' }],
    marginTop: 2,
  },
  scrollContent: {
    paddingRight: 8,
  },
  item: {
    width: 200,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRightWidth: 1,
    justifyContent: 'center',
  },
  itemInner: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  itemNum: {
    fontSize: 22,
    lineHeight: 26,
  },
  itemText: { flex: 1 },
  itemHeadline: { fontSize: 13, lineHeight: 18, marginBottom: 6 },
  itemMeta: { flexDirection: 'row', alignItems: 'center' },
  itemSource: { fontSize: 10, letterSpacing: 0.5 },
  itemTime: { fontSize: 10 },
});
