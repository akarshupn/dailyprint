import { useColorScheme } from 'react-native';
import { LightTheme, DarkTheme, ThemeColors } from '../constants/colors';

export function useTheme(): { colors: ThemeColors; isDark: boolean } {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  return {
    colors: isDark ? DarkTheme : LightTheme,
    isDark,
  };
}
