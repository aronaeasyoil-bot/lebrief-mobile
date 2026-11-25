import { Platform } from 'react-native';

/** LE BRIEF identity: red, black and white. Red sampled from the official wordmark. */
export const Brand = {
  red: '#D7141A',
  redDark: '#B10F14',
  black: '#0B0B0C',
  white: '#FFFFFF',
  up: '#138A4B',
  down: '#D7141A',
} as const;

export const Palette = {
  light: {
    background: '#FFFFFF',
    surface: '#F4F4F5',
    surfaceAlt: '#FAFAFA',
    card: '#FFFFFF',
    text: '#0B0B0C',
    textSecondary: '#55565C',
    textMuted: '#8A8B91',
    border: '#E4E4E7',
    accent: Brand.red,
    onAccent: '#FFFFFF',
    tabBar: '#FFFFFF',
    up: '#138A4B',
    down: '#C8121A',
    warningBg: '#FFF4E5',
    warningText: '#8A4B00',
  },
  dark: {
    background: '#0A0A0B',
    surface: '#17171A',
    surfaceAlt: '#111113',
    card: '#141416',
    text: '#F4F4F5',
    textSecondary: '#B4B5BB',
    textMuted: '#7D7E85',
    border: '#2A2A2F',
    accent: '#EF3B41',
    onAccent: '#FFFFFF',
    tabBar: '#0A0A0B',
    up: '#34C77B',
    down: '#FF5A5F',
    warningBg: '#2B2110',
    warningText: '#F5C46B',
  },
} as const;

export type Colors = { [K in keyof typeof Palette.light]: string };

/** Journalistic typography: a serif for headlines, the system sans for UI. */
export const Fonts = {
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, "Times New Roman", serif' })!,
  serifBold: Platform.select({ ios: 'Georgia-Bold', android: 'serif', default: 'Georgia, "Times New Roman", serif' })!,
  sans: Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui, -apple-system, sans-serif' })!,
  sansCondensed: Platform.select({ ios: 'System', android: 'sans-serif-condensed', default: 'system-ui, sans-serif' })!,
};

export const Space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const Radius = { sm: 4, md: 8, lg: 12 } as const;
export const MaxContentWidth = 760;
