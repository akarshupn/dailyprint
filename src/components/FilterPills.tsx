import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { CATEGORIES } from '../constants/categories';
import { ThemeColors } from '../constants/colors';
import { T } from '../hooks/useFonts';

interface FilterPillsProps {
  selectedId: string;
  onSelect: (id: string) => void;
  colors: ThemeColors;
}

export function FilterPills({ selectedId, onSelect, colors }: FilterPillsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {CATEGORIES.map((cat) => {
        const isActive = selectedId === cat.id;
        return (
          <TouchableOpacity
            key={cat.id}
            onPress={() => onSelect(cat.id)}
            activeOpacity={0.75}
            style={[
              styles.pill,
              isActive
                ? { backgroundColor: colors.pillBgActive }
                : { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
            ]}
          >
            <Text
              style={[
                styles.pillText,
                { color: isActive ? colors.pillTextActive : colors.pillText },
                isActive ? T.bold : T.medium,
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 8,
    flexDirection: 'row',
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 100,
    marginRight: 6,
  },
  pillText: {
    fontSize: 13,
    letterSpacing: 0.1,
  },
});
