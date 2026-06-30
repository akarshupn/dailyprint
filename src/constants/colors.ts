// DailyPrint Color Palette — extracted from uploaded swatch image
export const Palette = {
  lightGray: '#dbdbdb',
  offWhite: '#fafafa',
  pitchBlack: '#151616',
  midGray: '#908f8e',
  neonGreen: '#5ad673',
} as const;

export const LightTheme = {
  background: Palette.offWhite,
  surface: '#ffffff',
  surfaceAlt: Palette.lightGray,
  text: Palette.pitchBlack,
  textSecondary: Palette.midGray,
  accent: Palette.neonGreen,
  accentText: Palette.pitchBlack,
  border: Palette.lightGray,
  cardBg: '#ffffff',
  pillBg: Palette.lightGray,
  pillBgActive: Palette.pitchBlack,
  pillTextActive: Palette.offWhite,
  pillText: Palette.pitchBlack,
  headerBg: Palette.offWhite,
  divider: Palette.lightGray,
} as const;

export const DarkTheme = {
  background: Palette.pitchBlack,
  surface: '#1e1f1f',
  surfaceAlt: '#2a2b2b',
  text: Palette.offWhite,
  textSecondary: Palette.midGray,
  accent: Palette.neonGreen,
  accentText: Palette.pitchBlack,
  border: '#2a2b2b',
  cardBg: '#1e1f1f',
  pillBg: '#2a2b2b',
  pillBgActive: Palette.neonGreen,
  pillTextActive: Palette.pitchBlack,
  pillText: Palette.offWhite,
  headerBg: Palette.pitchBlack,
  divider: '#2a2b2b',
} as const;

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textSecondary: string;
  accent: string;
  accentText: string;
  border: string;
  cardBg: string;
  pillBg: string;
  pillBgActive: string;
  pillTextActive: string;
  pillText: string;
  headerBg: string;
  divider: string;
};
