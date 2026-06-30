import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { Article, GeminiSummary } from '../types';
import { ThemeColors } from '../constants/colors';
import { useGeminiSummary } from '../hooks/useGeminiSummary';
import { Icon } from './Icon';
import { T } from '../hooks/useFonts';

const { width } = Dimensions.get('window');

interface BulletArticleProps {
  article: Article;
  colors: ThemeColors;
  isDark: boolean;
}

function SentimentDot({ sentiment, colors }: { sentiment: string; colors: ThemeColors }) {
  const map: Record<string, { color: string; label: string }> = {
    positive: { color: '#5ad673', label: 'Positive outlook' },
    neutral:  { color: '#908f8e', label: 'Neutral' },
    negative: { color: '#e0645f', label: 'Negative outlook' },
  };
  const s = map[sentiment] ?? map.neutral;
  return (
    <View style={styles.sentimentRow}>
      <View style={[styles.sentimentDot, { backgroundColor: s.color }]} />
      <Text style={[styles.sentimentText, { color: colors.textSecondary }, T.medium]}>{s.label}</Text>
    </View>
  );
}

export function BulletArticle({ article, colors, isDark }: BulletArticleProps) {
  const { summarize } = useGeminiSummary();
  const [summary, setSummary] = useState<GeminiSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setSummaryLoading(true);
      const s = await summarize(article);
      setSummary(s);
      setSummaryLoading(false);
    })();
  }, [article.id]);

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric',
    });
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
      {article.urlToImage && (
        <Image source={{ uri: article.urlToImage }} style={styles.heroImage} resizeMode="cover" />
      )}

      <View style={[styles.content, { backgroundColor: colors.background }]}>
        {/* Source + Date */}
        <View style={styles.metaRow}>
          <Text style={[styles.source, { color: colors.accent }, T.bold]}>
            {article.source.name}
          </Text>
          <Text style={[styles.date, { color: colors.textSecondary }, T.regular]}>
            {formatDate(article.publishedAt)}
          </Text>
        </View>

        {/* Headline — serif display */}
        <Text style={[styles.headline, { color: colors.text }, T.display]}>
          {article.title}
        </Text>

        {/* TL;DR Block */}
        {summaryLoading ? (
          <View style={[styles.tldrBox, { backgroundColor: colors.surfaceAlt }]}>
            <ActivityIndicator color={colors.accent} size="small" />
            <Text style={[styles.tldrLoadingText, { color: colors.textSecondary }, T.regular]}>
              Summarizing with Gemini…
            </Text>
          </View>
        ) : summary ? (
          <View style={[styles.tldrBox, { backgroundColor: colors.surfaceAlt, borderLeftColor: colors.accent }]}>
            <Text style={[styles.tldrLabel, { color: colors.accent }, T.bold]}>SUMMARY</Text>
            <Text style={[styles.tldrText, { color: colors.text }, T.medium]}>{summary.tldr}</Text>
          </View>
        ) : null}

        {/* Stats row */}
        {summary && (
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Icon name="clock" size={13} color={colors.textSecondary} strokeWidth={1.75} />
              <Text style={[styles.statText, { color: colors.textSecondary }, T.regular]}>
                {summary.readTimeMinutes} min read
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <SentimentDot sentiment={summary.sentiment} colors={colors} />
          </View>
        )}

        {/* Tags */}
        {summary && summary.tags.length > 0 && (
          <View style={styles.tagsRow}>
            {summary.tags.slice(0, 4).map((tag) => (
              <View key={tag} style={[styles.tagPill, { borderColor: colors.border }]}>
                <Text style={[styles.tagText, { color: colors.textSecondary }, T.medium]}>{tag}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Section label */}
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionAccent, { backgroundColor: colors.accent }]} />
          <Text style={[styles.sectionLabel, { color: colors.text }, T.bold]}>Key points</Text>
        </View>

        {summaryLoading ? (
          <View style={styles.bulletsLoading}>
            {[1, 2, 3, 4, 5].map((i) => (
              <View key={i} style={[styles.bulletSkeleton, { backgroundColor: colors.surfaceAlt }]} />
            ))}
          </View>
        ) : (
          summary?.bullets.map((bullet, i) => (
            <View key={i} style={[styles.bulletRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.bulletNum, { color: colors.accent }, T.bold]}>
                {String(i + 1).padStart(2, '0')}
              </Text>
              <Text style={[styles.bulletText, { color: colors.text }, T.regular]}>{bullet}</Text>
            </View>
          ))
        )}

        {/* CTA */}
        <TouchableOpacity
          style={[styles.fullArticleBtn, { backgroundColor: colors.text }]}
          onPress={() => Linking.openURL(article.url)}
          activeOpacity={0.85}
        >
          <Text style={[styles.fullArticleBtnText, { color: colors.background }, T.bold]}>
            Read full article
          </Text>
          <Icon name="externalLink" size={15} color={colors.background} strokeWidth={2} />
        </TouchableOpacity>

        {article.author && (
          <Text style={[styles.author, { color: colors.textSecondary }, T.regular]}>
            By {article.author}
          </Text>
        )}

        <View style={{ height: 40 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  heroImage: { width, height: 240 },
  content: { padding: 24 },

  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  source: { fontSize: 12, letterSpacing: 0.8, textTransform: 'uppercase' },
  date: { fontSize: 12 },

  headline: { fontSize: 26, lineHeight: 32, marginBottom: 20 },

  tldrBox: { borderRadius: 10, padding: 16, marginBottom: 18, borderLeftWidth: 3, gap: 6 },
  tldrLabel: { fontSize: 10, letterSpacing: 1.5 },
  tldrText: { fontSize: 15, lineHeight: 22 },
  tldrLoadingText: { fontSize: 13 },

  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  statText: { fontSize: 12 },
  statDivider: { width: 1, height: 12 },
  sentimentRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sentimentDot: { width: 6, height: 6, borderRadius: 3 },
  sentimentText: { fontSize: 12 },

  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 24 },
  tagPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, borderWidth: 1 },
  tagText: { fontSize: 11 },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 18 },
  sectionAccent: { width: 14, height: 3, borderRadius: 2 },
  sectionLabel: { fontSize: 16 },

  bulletsLoading: { gap: 12, marginBottom: 24 },
  bulletSkeleton: { height: 44, borderRadius: 8 },

  bulletRow: { flexDirection: 'row', gap: 16, paddingVertical: 14, borderBottomWidth: 1, alignItems: 'flex-start' },
  bulletNum: { fontSize: 13, width: 22, marginTop: 1 },
  bulletText: { flex: 1, fontSize: 15, lineHeight: 23 },

  fullArticleBtn: {
    marginTop: 28,
    marginBottom: 14,
    paddingVertical: 16,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  fullArticleBtnText: { fontSize: 14, letterSpacing: 0.3 },

  author: { fontSize: 12, textAlign: 'center' },
});
