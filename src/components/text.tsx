import { Text, type TextProps, type TextStyle } from 'react-native';

import { useColors } from '@/state/preferences';
import { Fonts } from '@/theme';

type Variant = 'display' | 'headline' | 'title' | 'body' | 'caption' | 'kicker' | 'label';
type Tone = 'default' | 'secondary' | 'muted' | 'accent' | 'inverse';

const variants: Record<Variant, TextStyle> = {
  display: { fontFamily: Fonts.serifBold, fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.3 },
  headline: { fontFamily: Fonts.serifBold, fontSize: 20, lineHeight: 26, fontWeight: '700' },
  title: { fontFamily: Fonts.serifBold, fontSize: 16, lineHeight: 21, fontWeight: '700' },
  body: { fontFamily: Fonts.sans, fontSize: 15, lineHeight: 22 },
  caption: { fontFamily: Fonts.sans, fontSize: 12, lineHeight: 16 },
  kicker: {
    fontFamily: Fonts.sans,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  label: { fontFamily: Fonts.sans, fontSize: 14, lineHeight: 18, fontWeight: '600' },
};

export function Txt({
  variant = 'body',
  tone = 'default',
  style,
  ...rest
}: TextProps & { variant?: Variant; tone?: Tone }) {
  const colors = useColors();
  const color =
    tone === 'secondary'
      ? colors.textSecondary
      : tone === 'muted'
        ? colors.textMuted
        : tone === 'accent'
          ? colors.accent
          : tone === 'inverse'
            ? '#FFFFFF'
            : colors.text;
  return <Text {...rest} style={[variants[variant], { color }, style]} />;
}
