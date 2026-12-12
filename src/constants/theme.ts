/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

// The product uses one intentional cosmic palette in either device appearance.
const cosmic = {
  text: '#EEF4FF',
  background: '#080F1E',
  backgroundElement: '#121E32',
  backgroundSelected: '#1B2D47',
  textSecondary: '#A9B9D0',
  accent: '#70D7F4',
  accentSoft: 'rgba(112, 215, 244, 0.12)',
  danger: '#FF8B9B',
  dangerSoft: 'rgba(255, 139, 155, 0.12)',
  borderSubtle: 'rgba(151, 181, 222, 0.18)',
} as const;

export const Colors = { light: cosmic, dark: cosmic } as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 88;
export const MaxContentWidth = 800;
export const MinTouchTarget = Platform.select({ ios: 44, android: 48, default: 44 });
