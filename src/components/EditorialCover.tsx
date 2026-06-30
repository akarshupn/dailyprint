import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { T } from "../hooks/useFonts";
import { useNews } from "../hooks/useNews";
import { useTheme } from "../hooks/useTheme";
import { FilterPills } from "./FilterPills";
import { HeadlinesTicker } from "./HeadlineSticker";
import { HeroCard } from "./HeroCard";
import { Icon } from "./Icon";
import { SearchOverlay } from "./SearchOverlay";

function getTodayLabel(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function EditorialCover() {
  const { colors, isDark } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const { articles, loading, refreshing, refetch } = useNews(selectedCategory);
  const router = useRouter();

  const hero = articles[0];
  const secondary = articles.slice(1, 3);
  const rest = articles.slice(3, 10);

  function openArticle(id: string) {
    setSearchOpen(false);
    router.push({ pathname: "/reader/[id]", params: { id } });
  }

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* ── Top bar: date + search ───────────────────────────── */}
      <View style={styles.topBar}>
        <Text
          style={[styles.dateLabel, { color: colors.textSecondary }, T.medium]}
        >
          {getTodayLabel()}
        </Text>
        <TouchableOpacity
          onPress={() => setSearchOpen(true)}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={[styles.searchBtn, { borderColor: colors.border }]}
        >
          <Icon
            name="search"
            size={17}
            color={colors.text}
            strokeWidth={1.75}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refetch}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
      >
        {/* ── Masthead ──────────────────────────────────────── */}
        <View style={styles.masthead}>
          <Text style={[styles.logo, { color: colors.text }, T.display]}>
            Daily<Text style={{ color: colors.accent }}>Print</Text>
          </Text>
          <Text
            style={[styles.tagline, { color: colors.textSecondary }, T.regular]}
          >
            The tech briefing for people who build
          </Text>
        </View>

        {/* ── Filter pills ──────────────────────────────────── */}
        <FilterPills
          selectedId={selectedCategory}
          onSelect={setSelectedCategory}
          colors={colors}
        />

        {loading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="small" color={colors.accent} />
            <Text
              style={[
                styles.loaderText,
                { color: colors.textSecondary },
                T.regular,
              ]}
            >
              Fetching today's stories
            </Text>
          </View>
        ) : (
          <>
            {/* ── Today's Headlines ticker ─────────────────────── */}
            <View style={styles.section}>
              <HeadlinesTicker
                articles={articles}
                colors={colors}
                onPress={openArticle}
              />
            </View>

            {/* ── Hero story ────────────────────────────────────── */}
            {hero && (
              <View style={styles.section}>
                <HeroCard
                  article={hero}
                  onPress={() => openArticle(hero.id)}
                  colors={colors}
                  variant="large"
                />
              </View>
            )}

            {/* ── 2-column grid ─────────────────────────────────── */}
            {secondary.length > 0 && (
              <View style={[styles.section, styles.gridRow]}>
                {secondary.map((art) => (
                  <HeroCard
                    key={art.id}
                    article={art}
                    onPress={() => openArticle(art.id)}
                    colors={colors}
                    variant="medium"
                  />
                ))}
              </View>
            )}

            {/* ── Divider ───────────────────────────────────────── */}
            {rest.length > 0 && (
              <View style={styles.sectionDivider}>
                <Text
                  style={[styles.dividerLabel, { color: colors.text }, T.bold]}
                >
                  More stories
                </Text>
                <View
                  style={[
                    styles.dividerLine,
                    { backgroundColor: colors.border },
                  ]}
                />
              </View>
            )}

            {/* ── List ──────────────────────────────────────────── */}
            <View style={[styles.section, styles.listGap]}>
              {rest.map((art, i) => (
                <React.Fragment key={art.id}>
                  <HeroCard
                    article={art}
                    onPress={() => openArticle(art.id)}
                    colors={colors}
                    variant="small"
                  />
                  {i < rest.length - 1 && (
                    <View
                      style={[
                        styles.listDivider,
                        { backgroundColor: colors.border },
                      ]}
                    />
                  )}
                </React.Fragment>
              ))}
            </View>

            {/* ── Footer ────────────────────────────────────────── */}
            <View style={[styles.footer, { borderTopColor: colors.border }]}>
              <Text
                style={[
                  styles.footerText,
                  { color: colors.textSecondary },
                  T.regular,
                ]}
              >
                DailyPrint · Powered by NewsAPI & Gemini
              </Text>
            </View>
          </>
        )}
      </ScrollView>

      {searchOpen && (
        <SearchOverlay
          articles={articles}
          colors={colors}
          isDark={isDark}
          onSelectArticle={openArticle}
          onClose={() => setSearchOpen(false)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  dateLabel: { fontSize: 12, letterSpacing: 0.3 },
  searchBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },

  masthead: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20 },
  logo: { fontSize: 38, lineHeight: 42 },
  tagline: { fontSize: 13, marginTop: 4, letterSpacing: 0.1 },

  loader: { alignItems: "center", paddingTop: 60, gap: 12 },
  loaderText: { fontSize: 13 },

  section: { paddingHorizontal: 20 },
  gridRow: { flexDirection: "row", gap: 12 },

  sectionDivider: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 16,
    marginTop: 4,
  },
  dividerLabel: { fontSize: 15 },
  dividerLine: { flex: 1, height: 1 },

  listGap: {},
  listDivider: { height: 1, marginVertical: 16 },

  footer: {
    padding: 24,
    alignItems: "center",
    borderTopWidth: 1,
    marginTop: 24,
    marginBottom: 40,
  },
  footerText: { fontSize: 11, letterSpacing: 0.2 },
});
