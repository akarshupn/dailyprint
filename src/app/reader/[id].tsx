import { useLocalSearchParams, useNavigation } from "expo-router";
import { useMemo } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PageFlipReader } from "../../components/PageFlipReader";
import { useNews } from "../../hooks/useNews";
import { useTheme } from "../../hooks/useTheme";

export default function ReaderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, isDark } = useTheme();

  const categoryId = useMemo(
    () => (id as string)?.split("-")[0] ?? "all",
    [id],
  );
  const { articles, loading } = useNews(categoryId);

  const initialIndex = useMemo(
    () =>
      Math.max(
        0,
        articles.findIndex((a) => a.id === id),
      ),
    [articles, id],
  );

  const navigation = useNavigation();

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.center, { backgroundColor: colors.background }]}
      >
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Loading articles...
        </Text>
      </SafeAreaView>
    );
  }

  if (!articles.length) {
    return (
      <SafeAreaView
        style={[styles.center, { backgroundColor: colors.background }]}
      >
        <Text style={[styles.errorText, { color: colors.text }]}>
          No articles found.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <PageFlipReader
        articles={articles}
        initialIndex={initialIndex}
        colors={colors}
        isDark={isDark}
        onBack={() => navigation.goBack()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  loadingText: { fontSize: 14, fontWeight: "600" },
  errorText: { fontSize: 16, fontWeight: "700" },
});
