import { Link, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';

import { useColors } from '@/state/preferences';
import { Space } from '@/theme';
import { Txt } from './text';

export function SectionHeader({ title, href, action = 'Tout voir' }: { title: string; href?: Href; action?: string }) {
  const colors = useColors();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        paddingHorizontal: Space.lg,
        paddingTop: Space.xl,
        paddingBottom: Space.sm,
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.sm }}>
        <View style={{ width: 4, height: 18, backgroundColor: colors.accent }} />
        <Txt variant="kicker" style={{ fontSize: 13 }} accessibilityRole="header">
          {title}
        </Txt>
      </View>
      {href ? (
        <Link href={href} asChild>
          <Pressable hitSlop={8} accessibilityRole="link">
            <Txt variant="caption" tone="accent" style={{ fontWeight: '700' }}>
              {action} ›
            </Txt>
          </Pressable>
        </Link>
      ) : null}
    </View>
  );
}

export function Divider({ inset = Space.lg }: { inset?: number }) {
  const colors = useColors();
  return <View style={{ height: 1, backgroundColor: colors.border, marginHorizontal: inset }} />;
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: active ? colors.accent : colors.border,
        backgroundColor: active ? colors.accent : 'transparent',
      }}>
      <Txt variant="caption" style={{ fontWeight: '700', color: active ? '#FFFFFF' : colors.text }}>
        {label}
      </Txt>
    </Pressable>
  );
}
