import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView, View } from 'react-native';

import type { MarketPrice } from '@/api/types';
import { formatChange, formatPrice, isIndicative } from '@/lib/market';
import { useColors } from '@/state/preferences';
import { Radius, Space } from '@/theme';
import { Txt } from './text';

export { formatChange, formatPrice, isIndicative };

export function ChangeBadge({ change }: { change: number }) {
  const colors = useColors();
  const color = change > 0 ? colors.up : change < 0 ? colors.down : colors.textMuted;
  const icon = change > 0 ? 'caret-up' : change < 0 ? 'caret-down' : 'remove';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      <Ionicons name={icon} size={11} color={color} />
      <Txt variant="caption" style={{ color, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
        {formatChange(change)}
      </Txt>
    </View>
  );
}

export function MarketStrip({ prices }: { prices: MarketPrice[] }) {
  const colors = useColors();
  if (!prices.length) return null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: Space.lg, gap: Space.sm }}>
      {prices.map((p) => (
        <View
          key={p.code}
          accessible
          accessibilityLabel={`${p.name} ${formatPrice(p)} ${p.unit}, ${formatChange(p.change)}`}
          style={{
            minWidth: 128,
            padding: Space.md,
            borderRadius: Radius.md,
            backgroundColor: colors.surface,
            gap: 4,
          }}>
          <Txt variant="caption" tone="secondary" numberOfLines={1} style={{ fontWeight: '700' }}>
            {p.name}
          </Txt>
          <Txt variant="label" style={{ fontVariant: ['tabular-nums'] }}>
            {formatPrice(p)} <Txt variant="caption" tone="muted">{p.unit}</Txt>
          </Txt>
          <ChangeBadge change={p.change} />
          {isIndicative(p) ? (
            <Txt variant="caption" style={{ color: colors.warningText, fontSize: 10 }}>
              Indicatif
            </Txt>
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}
