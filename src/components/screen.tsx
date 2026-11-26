import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/state/preferences';
import { Space } from '@/theme';
import { Txt } from './text';
import { Wordmark } from './wordmark';

/** Room left at the bottom of tab screens so content clears the floating tab bar. */
export const TAB_BAR_SPACE = 120;

type IconName = keyof typeof Ionicons.glyphMap;

/** Round, softly shadowed icon button used in the top bar. */
export function RoundButton({ icon, href, label }: { icon: IconName; href: Href; label: string }) {
  const colors = useColors();
  return (
    <Link href={href} asChild>
      <Pressable
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
          shadowColor: '#000',
          shadowOpacity: 0.08,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
          elevation: 2,
        }}>
        <Ionicons name={icon} size={21} color={colors.text} />
      </Pressable>
    </Link>
  );
}

/** Top bar of the tab screens: search on the left, LE BRIEF (or a title) centred, alerts on the right. */
export function TopBar({ title, children }: { title?: string; children?: ReactNode }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + Space.xs, backgroundColor: colors.background }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: Space.lg,
          paddingBottom: Space.sm,
        }}>
        <RoundButton icon="search" href="/search" label="Rechercher" />
        <View style={{ flex: 1, alignItems: 'center' }}>
          {title ? (
            <Txt variant="headline" accessibilityRole="header" style={{ fontSize: 22 }} numberOfLines={1}>
              {title}
            </Txt>
          ) : (
            <Wordmark size={30} />
          )}
        </View>
        <RoundButton icon="notifications-outline" href="/notifications" label="Alertes et notifications" />
      </View>
      {children}
    </View>
  );
}

/** Two-option pill switch, as in "À la une | Toute l'actualité". */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
}) {
  const colors = useColors();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        marginHorizontal: Space.lg,
        marginBottom: Space.md,
        padding: 4,
        borderRadius: 999,
        backgroundColor: colors.surface,
      }}>
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={{
              flex: 1,
              alignItems: 'center',
              paddingVertical: 10,
              borderRadius: 999,
              backgroundColor: active ? colors.card : 'transparent',
              borderWidth: active ? 1 : 0,
              borderColor: colors.border,
              shadowColor: '#000',
              shadowOpacity: active ? 0.06 : 0,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 1 },
            }}>
            <Txt
              variant="label"
              style={{ fontSize: 16, fontWeight: active ? '600' : '500', color: active ? colors.accent : colors.textMuted }}>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
