import type { BottomTabBarProps } from 'expo-router/tabs';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/state/preferences';
import { Txt } from './text';

/** Floating, rounded tab bar with a highlighted pill behind the active tab. */
export function FloatingTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const focusedKey = state.routes[state.index]?.key;
  // Screens declared with `href: null` are hidden by expo-router.
  const routes = state.routes.filter((r) => {
    const o = descriptors[r.key]?.options as { hidden?: boolean; tabBarItemStyle?: { display?: string } } | undefined;
    return o && !o.hidden && o.tabBarItemStyle?.display !== 'none';
  });
  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 0, right: 0, bottom: Math.max(insets.bottom - 6, 10), alignItems: 'center' }}>
      <View
        accessibilityRole="tablist"
        style={{
          flexDirection: 'row',
          width: '92%',
          maxWidth: 560,
          padding: 6,
          borderRadius: 36,
          backgroundColor: colors.tabBar,
          borderWidth: 1,
          borderColor: colors.border,
          shadowColor: '#000',
          shadowOpacity: 0.14,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 6 },
          elevation: 10,
        }}>
        {routes.map((route) => {
          const { options } = descriptors[route.key];
          const focused = route.key === focusedKey;
          const color = focused ? colors.accent : colors.text;
          const label = typeof options.title === 'string' ? options.title : route.name;
          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              if (Platform.OS === 'ios') Haptics.selectionAsync().catch(() => {});
              navigateToTab(route.key);
            }
          };
          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 8,
                gap: 3,
                borderRadius: 30,
                backgroundColor: focused ? colors.surface : 'transparent',
              }}>
              {options.tabBarIcon?.({ focused, color, size: 24 })}
              <Txt
                numberOfLines={1}
                style={{ fontSize: 11, lineHeight: 14, fontWeight: focused ? '700' : '500', color }}>
                {label}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
