import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';

import { useMarketPrices } from '@/api/hooks';
import { FloatingTabBar } from '@/components/tab-bar';

type IconName = keyof typeof Ionicons.glyphMap;

function icon(active: IconName, inactive: IconName) {
  function TabIcon({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) {
    return <Ionicons name={focused ? active : inactive} color={String(color)} size={size} />;
  }
  return TabIcon;
}

export default function TabsLayout() {
  // Markets only appear once licensed prices are published: an empty tab would mislead readers.
  const markets = useMarketPrices();
  const hasMarkets = (markets.data?.length ?? 0) > 0;
  return (
    <Tabs tabBar={(props) => <FloatingTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Accueil', tabBarIcon: icon('home', 'home-outline') }} />
      <Tabs.Screen name="news" options={{ title: 'Actualités', tabBarIcon: icon('newspaper', 'newspaper-outline') }} />
      <Tabs.Screen name="editions" options={{ title: 'Éditions', tabBarIcon: icon('calendar', 'calendar-outline') }} />
      <Tabs.Screen name="markets" options={{ title: 'Marchés', href: hasMarkets ? undefined : null, tabBarIcon: icon('stats-chart', 'stats-chart-outline') }} />
      <Tabs.Screen
        name="account"
        options={{ title: 'Mon compte', tabBarIcon: icon('person-circle', 'person-circle-outline') }}
      />
    </Tabs>
  );
}
