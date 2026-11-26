import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, View } from 'react-native';

import { RowCard } from '@/components/article-card';
import { TAB_BAR_SPACE, TopBar } from '@/components/screen';
import { Chip, Divider } from '@/components/section';
import { Empty, ErrorState, Loading } from '@/components/states';
import { Txt } from '@/components/text';
import { articleDate, isRecent } from '@/lib/article';
import { COUNTRIES, detectCountries, REGIONS, type Region } from '@/lib/countries';
import { useCatalog } from '@/lib/use-catalog';
import { useColors } from '@/state/preferences';
import { Space } from '@/theme';

type Period = 'all' | '24h' | '7d' | '30d';
const PERIODS: { key: Period; label: string; hours: number }[] = [
  { key: 'all', label: 'Toutes dates', hours: 0 },
  { key: '24h', label: '24 h', hours: 24 },
  { key: '7d', label: '7 jours', hours: 24 * 7 },
  { key: '30d', label: '30 jours', hours: 24 * 30 },
];

function ChipRow({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: Space.lg, gap: Space.sm }}>
      {children}
    </ScrollView>
  );
}

export default function News() {
  const colors = useColors();
  const params = useLocalSearchParams<{ country?: string; category?: string }>();
  const { articles, categories, categoryOf, isLoading, error, refetch, isRefetching } = useCatalog();
  const [categoryId, setCategoryId] = useState<number | null>(params.category ? Number(params.category) : null);
  const [region, setRegion] = useState<Region | null>(null);
  const [country, setCountry] = useState<string | null>(params.country ?? null);
  const [period, setPeriod] = useState<Period>('all');

  const filtered = useMemo(() => {
    const hours = PERIODS.find((p) => p.key === period)!.hours;
    return articles.filter((a) => {
      if (categoryId && a.categoryId !== categoryId) return false;
      if (hours && !isRecent(articleDate(a), hours)) return false;
      if (country || region) {
        const cs = detectCountries(a);
        if (country && !cs.some((c) => c.code === country)) return false;
        if (region && !cs.some((c) => c.region === region)) return false;
      }
      return true;
    });
  }, [articles, categoryId, region, country, period]);

  const countriesInRegion = COUNTRIES.filter((c) => !region || c.region === region);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <TopBar title="Actualités" />
      <FlatList
        data={filtered}
        keyExtractor={(a) => String(a.id)}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.accent} />}
        ItemSeparatorComponent={() => <Divider />}
        ListHeaderComponent={
          <View style={{ gap: Space.sm, paddingVertical: Space.md }}>
            <ChipRow>
              <Chip label="Tous les secteurs" active={!categoryId} onPress={() => setCategoryId(null)} />
              {categories.map((c) => (
                <Chip key={c.id} label={c.nameFr} active={categoryId === c.id} onPress={() => setCategoryId(categoryId === c.id ? null : c.id)} />
              ))}
            </ChipRow>
            <ChipRow>
              <Chip label="Toutes régions" active={!region} onPress={() => { setRegion(null); setCountry(null); }} />
              {REGIONS.map((r) => (
                <Chip key={r} label={r} active={region === r} onPress={() => { setRegion(region === r ? null : r); setCountry(null); }} />
              ))}
            </ChipRow>
            <ChipRow>
              <Chip label="Tous pays" active={!country} onPress={() => setCountry(null)} />
              {countriesInRegion.map((c) => (
                <Chip key={c.code} label={c.name} active={country === c.code} onPress={() => setCountry(country === c.code ? null : c.code)} />
              ))}
            </ChipRow>
            <ChipRow>
              {PERIODS.map((p) => (
                <Chip key={p.key} label={p.label} active={period === p.key} onPress={() => setPeriod(p.key)} />
              ))}
            </ChipRow>
            <Txt variant="caption" tone="muted" style={{ paddingHorizontal: Space.lg }}>
              {filtered.length} article{filtered.length > 1 ? 's' : ''}
            </Txt>
          </View>
        }
        renderItem={({ item }) => <RowCard article={item} category={categoryOf(item.categoryId)} />}
        ListEmptyComponent={
          isLoading ? (
            <Loading />
          ) : error ? (
            <ErrorState message={(error as Error).message} onRetry={refetch} />
          ) : (
            <Empty title="Aucun article" text="Aucun article ne correspond à ces filtres." />
          )
        }
        contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
      />
    </View>
  );
}
