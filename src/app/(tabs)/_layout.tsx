import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';

import { useColors } from '@/state/preferences';

type IconName = keyof typeof Ionicons.glyphMap;

function icon(active: IconName, inactive: IconName) {
  function TabIcon({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) {
    return <Ionicons name={focused ? active : inactive} color={String(color)} size={size - 2} />;
  }
  return TabIcon;
}

export default function TabsLayout() {
  const colors = useColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.tabBar, borderTopColor: colors.border },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Accueil', tabBarIcon: icon('home', 'home-outline') }} />
      <Tabs.Screen name="news" options={{ title: 'Actualités', tabBarIcon: icon('newspaper', 'newspaper-outline') }} />
      <Tabs.Screen name="editions" options={{ title: 'Éditions', tabBarIcon: icon('calendar', 'calendar-outline') }} />
      <Tabs.Screen
        name="markets"
        options={{ title: 'Marchés', tabBarIcon: icon('stats-chart', 'stats-chart-outline') }}
      />
      <Tabs.Screen name="account" options={{ title: 'Mon compte', tabBarIcon: icon('person', 'person-outline') }} />
    </Tabs>
  );
}
