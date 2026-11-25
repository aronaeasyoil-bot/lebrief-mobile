import { ScrollView, View } from 'react-native';

import { Chip, SectionHeader } from '@/components/section';
import { Txt } from '@/components/text';
import { TEXT_SCALES, usePreferences, type ThemeMode } from '@/state/preferences';
import { Fonts, Radius, Space } from '@/theme';

const THEMES: { key: ThemeMode; label: string }[] = [
  { key: 'system', label: 'Automatique' },
  { key: 'light', label: 'Clair' },
  { key: 'dark', label: 'Sombre' },
];

const SCALE_LABELS: Record<number, string> = { 0.9: 'Petit', 1: 'Normal', 1.15: 'Grand', 1.3: 'Très grand', 1.5: 'Maximum' };

export default function Settings() {
  const { themeMode, setThemeMode, textScale, setTextScale, colors } = usePreferences();
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: Space.xxl }}>
      <SectionHeader title="Apparence" />
      <View style={{ flexDirection: 'row', gap: Space.sm, paddingHorizontal: Space.lg }}>
        {THEMES.map((t) => (
          <Chip key={t.key} label={t.label} active={themeMode === t.key} onPress={() => setThemeMode(t.key)} />
        ))}
      </View>

      <SectionHeader title="Taille du texte des articles" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm, paddingHorizontal: Space.lg }}>
        {TEXT_SCALES.map((s) => (
          <Chip key={s} label={SCALE_LABELS[s]} active={textScale === s} onPress={() => setTextScale(s)} />
        ))}
      </View>
      <View style={{ margin: Space.lg, padding: Space.lg, borderRadius: Radius.md, backgroundColor: colors.surface }}>
        <Txt style={{ fontFamily: Fonts.serif, fontSize: 18 * textScale, lineHeight: 18 * textScale * 1.6 }}>
          Le secteur énergétique africain attire des investissements records, portés par le gaz naturel, le solaire et
          les minerais critiques.
        </Txt>
      </View>
      <Txt variant="caption" tone="muted" style={{ paddingHorizontal: Space.lg }}>
        L'application respecte aussi la taille de texte définie dans les réglages d'accessibilité de votre téléphone.
      </Txt>
    </ScrollView>
  );
}
