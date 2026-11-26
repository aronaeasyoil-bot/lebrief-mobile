import Ionicons from '@expo/vector-icons/Ionicons';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';

import { useMarketPrices } from '@/api/hooks';
import type { MarketPrice } from '@/api/types';
import { ChangeBadge, formatPrice, isIndicative } from '@/components/market';
import { TAB_BAR_SPACE, TopBar } from '@/components/screen';
import { Divider, SectionHeader } from '@/components/section';
import { Empty, ErrorState, Loading } from '@/components/states';
import { Txt } from '@/components/text';
import { toDate } from '@/lib/article';
import { useColors } from '@/state/preferences';
import { Radius, Space } from '@/theme';

const updatedFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/**
 * Commodities requested for the app. They are only displayed when the website
 * actually provides them; nothing is simulated.
 */
const WATCHLIST = ['Brent', 'WTI', 'Gaz naturel', 'Or', 'Cuivre', 'Cobalt', 'Lithium', 'Nickel'];

function ChangeBar({ change, max }: { change: number; max: number }) {
  const colors = useColors();
  const width = max > 0 ? Math.min(1, Math.abs(change) / max) : 0;
  return (
    <View style={{ height: 4, backgroundColor: colors.surface, borderRadius: 2, overflow: 'hidden' }}>
      <View
        style={{
          width: `${Math.max(width * 100, 2)}%`,
          height: 4,
          backgroundColor: change >= 0 ? colors.up : colors.down,
          alignSelf: change >= 0 ? 'flex-start' : 'flex-end',
        }}
      />
    </View>
  );
}

function Row({ p, max }: { p: MarketPrice; max: number }) {
  const colors = useColors();
  const updated = toDate(p.updatedAt);
  const indicative = isIndicative(p);
  return (
    <View style={{ paddingHorizontal: Space.lg, paddingVertical: Space.md, gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: Space.md }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt variant="label">{p.name}</Txt>
          <Txt variant="caption" tone="muted">
            {p.sourceLabel ?? 'Source non précisée'}
            {updated ? ` · ${updatedFmt.format(updated)}` : ''}
          </Txt>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 2 }}>
          <Txt variant="title" style={{ fontVariant: ['tabular-nums'] }}>
            {formatPrice(p)} <Txt variant="caption" tone="muted">{p.unit}</Txt>
          </Txt>
          <ChangeBadge change={p.change} />
        </View>
      </View>
      <ChangeBar change={p.change} max={max} />
      {indicative && (
        <View style={{ alignSelf: 'flex-start', backgroundColor: colors.warningBg, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 }}>
          <Txt variant="caption" style={{ color: colors.warningText, fontWeight: '600' }}>
            Valeur indicative, non actualisée
          </Txt>
        </View>
      )}
      {p.sourceUrl ? (
        <Pressable onPress={() => WebBrowser.openBrowserAsync(p.sourceUrl!)} accessibilityRole="link">
          <Txt variant="caption" tone="accent">
            Voir la source ›
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

export default function Markets() {
  const colors = useColors();
  const { data, isLoading, error, refetch, isRefetching } = useMarketPrices();
  const prices = data ?? [];
  const max = Math.max(...prices.map((p) => Math.abs(p.change)), 0.01);
  const missing = WATCHLIST.filter((w) => !prices.some((p) => p.name.toLowerCase().includes(w.toLowerCase())));

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <TopBar title="Marchés" />
      <ScrollView
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={colors.accent} />}
        contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}>
        <SectionHeader title="Énergie, métaux et indices" />
        {isLoading && !prices.length ? (
          <Loading />
        ) : error && !prices.length ? (
          <ErrorState message={(error as Error).message} onRetry={refetch} />
        ) : prices.length === 0 ? (
          <Empty icon="stats-chart-outline" title="Aucune donnée de marché" />
        ) : (
          prices.map((p, i) => (
            <View key={p.code}>
              {i > 0 && <Divider />}
              <Row p={p} max={max} />
            </View>
          ))
        )}

        <View style={{ margin: Space.lg, padding: Space.lg, borderRadius: Radius.md, backgroundColor: colors.surface, gap: Space.sm }}>
          <View style={{ flexDirection: 'row', gap: Space.sm, alignItems: 'center' }}>
            <Ionicons name="information-circle-outline" size={18} color={colors.textSecondary} />
            <Txt variant="label">À propos de ces données</Txt>
          </View>
          <Txt variant="caption" tone="secondary">
            Les cours proviennent des données publiées par LE BRIEF, avec leur source et leur date de mise à jour. Ils ne
            constituent pas un conseil en investissement. Les valeurs marquées « indicatives » ne sont pas actualisées en
            temps réel.
          </Txt>
          {missing.length > 0 && (
            <Txt variant="caption" tone="muted">
              Bientôt disponibles avec un fournisseur de données sous licence : {missing.join(', ')}. Les graphiques
              historiques arriveront avec ce fournisseur.
            </Txt>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
