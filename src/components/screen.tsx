import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/state/preferences';
import { Space } from '@/theme';
import { Txt } from './text';
import { Wordmark } from './wordmark';

/** Top bar used by the tab screens: wordmark or title, plus search. */
export function TopBar({ title, right }: { title?: string; right?: ReactNode }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingTop: insets.top + Space.sm,
        paddingBottom: Space.md,
        paddingHorizontal: Space.lg,
        backgroundColor: colors.background,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
      {title ? (
        <Txt variant="headline" accessibilityRole="header" style={{ fontSize: 22 }}>
          {title}
        </Txt>
      ) : (
        <Wordmark size={24} />
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.lg }}>
        {right}
        <Link href="/search" asChild>
          <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel="Rechercher">
            <Ionicons name="search" size={22} color={colors.text} />
          </Pressable>
        </Link>
      </View>
    </View>
  );
}
