import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
  Image,
  Keyboard,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
  useSharedValue,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { ThemeColors } from '../constants/colors';
import { Article } from '../types';
import { Icon } from './Icon';
import { T } from '../hooks/useFonts';

const { width } = Dimensions.get('window');

interface SearchOverlayProps {
  articles: Article[];
  colors: ThemeColors;
  isDark: boolean;
  onSelectArticle: (id: string) => void;
  onClose: () => void;
}

function formatTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return `${Math.floor(diff / 60000)}m ago`;
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function SearchResult({
  article,
  onPress,
  colors,
  query,
}: {
  article: Article;
  onPress: () => void;
  colors: ThemeColors;
  query: string;
}) {
  // Highlight matching text
  function highlight(text: string) {
    if (!query) return <Text style={[styles.resultTitle, { color: colors.text }]}>{text}</Text>;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return (
      <Text style={[styles.resultTitle, { color: colors.text }]}>
        {parts.map((part, i) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <Text key={i} style={[styles.highlighted, { backgroundColor: colors.accent, color: colors.accentText }]}>
              {part}
            </Text>
          ) : part
        )}
      </Text>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.resultRow, { borderBottomColor: colors.border }]}
    >
      {article.urlToImage && (
        <Image source={{ uri: article.urlToImage }} style={styles.resultThumb} resizeMode="cover" />
      )}
      <View style={styles.resultBody}>
        <Text style={[styles.resultSource, { color: colors.accent }, T.bold]}>
          {article.source.name}
        </Text>
        {highlight(article.title)}
        <Text style={[styles.resultTime, { color: colors.textSecondary }, T.regular]}>
          {formatTime(article.publishedAt)}
        </Text>
      </View>
      <Icon name="chevronRight" size={16} color={colors.textSecondary} />
    </TouchableOpacity>
  );
}

export function SearchOverlay({ articles, colors, isDark, onSelectArticle, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<TextInput>(null);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return articles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.source.name.toLowerCase().includes(q) ||
        (a.description ?? '').toLowerCase().includes(q)
    ).slice(0, 15);
  }, [query, articles]);

  return (
    <Animated.View
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(150)}
      style={[styles.overlay, { backgroundColor: colors.background }]}
    >
      {/* Search bar */}
      <View style={[styles.searchBar, { borderBottomColor: colors.border }]}>
        <Icon name="search" size={18} color={colors.textSecondary} />
        <TextInput
          ref={inputRef}
          autoFocus
          value={query}
          onChangeText={setQuery}
          placeholder="Search stories, sources…"
          placeholderTextColor={colors.textSecondary}
          style={[styles.input, { color: colors.text }, T.regular]}
          returnKeyType="search"
          clearButtonMode="never"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Icon name="x" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
        <View style={[styles.dividerV, { backgroundColor: colors.border }]} />
        <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={[styles.cancelBtn, { color: colors.text }, T.medium]}>Cancel</Text>
        </TouchableOpacity>
      </View>

      {/* Results */}
      {query.length === 0 ? (
        <View style={styles.emptyState}>
          <Icon name="search" size={40} color={colors.border} strokeWidth={1} />
          <Text style={[styles.emptyTitle, { color: colors.text }, T.bold]}>Search DailyPrint</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }, T.regular]}>
            Find stories by headline, topic, or source
          </Text>
        </View>
      ) : results.length === 0 ? (
        <View style={styles.emptyState}>
          <Icon name="newspaper" size={40} color={colors.border} strokeWidth={1} />
          <Text style={[styles.emptyTitle, { color: colors.text }, T.bold]}>No results</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }, T.regular]}>
            Try a different keyword
          </Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(a) => a.id}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
          renderItem={({ item }) => (
            <SearchResult
              article={item}
              query={query}
              colors={colors}
              onPress={() => {
                Keyboard.dismiss();
                onSelectArticle(item.id);
              }}
            />
          )}
        />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    zIndex: 100,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
    borderBottomWidth: 1,
    marginTop: 56, // below status bar
  },
  input: {
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
  dividerV: { width: 1, height: 20 },
  cancelBtn: { fontSize: 14 },

  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingBottom: 80,
  },
  emptyTitle: { fontSize: 18, marginTop: 8 },
  emptySubtitle: { fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },

  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
    borderBottomWidth: 1,
  },
  resultThumb: { width: 60, height: 60, borderRadius: 8, flexShrink: 0 },
  resultBody: { flex: 1, gap: 3 },
  resultSource: { fontSize: 10, letterSpacing: 1 },
  resultTitle: { fontSize: 14, lineHeight: 20 },
  resultTime: { fontSize: 11 },
  highlighted: { borderRadius: 2, overflow: 'hidden' },
});
