import {
  useFonts,
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans';
import {
  DMSerifDisplay_400Regular,
} from '@expo-google-fonts/dm-serif-display';

export function useAppFonts() {
  const [fontsLoaded] = useFonts({
    'DMSans-Regular': DMSans_400Regular,
    'DMSans-Medium': DMSans_500Medium,
    'DMSans-Bold': DMSans_700Bold,
    'DMSerif-Regular': DMSerifDisplay_400Regular,
  });
  return fontsLoaded;
}

// Typography presets
export const T = {
  // Display — serif, for headlines
  display: { fontFamily: 'DMSerif-Regular' } as const,
  // UI — sans, various weights
  regular:  { fontFamily: 'DMSans-Regular'  } as const,
  medium:   { fontFamily: 'DMSans-Medium'   } as const,
  bold:     { fontFamily: 'DMSans-Bold'     } as const,
};
