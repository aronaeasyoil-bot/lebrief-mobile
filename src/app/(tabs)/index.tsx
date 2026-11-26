import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, View } from 'react-native';

import { useFeaturedArticles, useMagazines, useMarketPrices } from '@/api/hooks';
import { ArticleGrid, HeroCard, NumberedCard, RowCard, TileCard } from '@/components/article-card';
import { MagazineCover } from '@/components/magazine-cover';
import { MarketStrip } from '@/components/market';
import { Segmented, TAB_BAR_SPACE, TopBar } from '@/components/screen';
import { Divider, SectionHeader } from '@/components/section';
import { ErrorState, Loading } from '@/components/states';
import { Txt } from '@/components/text';
import { articleDate, dayKey, formatLongDate, groupEditions, isRecent, localized } from '@/lib/article';
import { COUNTRIES, detectCountries } from '@/lib/countries';
import { useCatalog } from '@/lib/use-catalog';
import { useColors } from '@/state/preferences';
import { Brand, Radius, Space } from '@/theme';

const ANALYSIS_SLUGS = ['analyses', 'experts', 'portraits'];
const PAGE = 30;

type Mode = 'une' | 'all';
const MODES: { key: Mode; label: string }[] = [
  { key: 'une', label: 'À la une' },
  { key: 'all', label: 'Tous les articles' },
];

export default function Home() {
  const colors = useColors();
  const { articles, categories, categoryOf, isLoading, error, refetch, isRefetching } = useCatalog();
  const featured = useFeaturedArticles();
  const markets = useMarketPrices();
  const magazines = useMagazines();
  const [mode, setMode] = useState<Mode>('une');
  const [limit, setLimit] = useState(PAGE);

  const sections = useMemo(() => {
    const hero = featured.data?.[0] ?? articles[0];
    const taken = new Set<number>(hero ? [hero.id] : []);
    const pick = (list: typeof articles, n: number) => {
      const out = list.filter((a) => !taken.has(a.id)).slice(0, n);
      out.forEach((a) => taken.add(a.id));
      return out;
    };
    const breaking = articles.filter((a) => isRecent(articleDate(a), 6)).slice(0, 3);
    const alaune = pick(featured.data ?? [], 4);
    const grid = [...alaune, ...pick(articles, 6 - alaune.length)];
    const latest = pick(articles, 6);
    const editions = groupEditions(articles);
    const analysisIds = new Set(categories.filter((c) => ANALYSIS_SLUGS.includes(c.slug)).map((c) => c.id));
    const analyses = pick(
      articles.filter((a) => analysisIds.has(a.categoryId)),
      5,
    );
    const bySector = categories
      .map((c) => ({ category: c, items: articles.filter((a) => a.categoryId === c.id).slice(0, 6) }))
      .filter((s) => s.items.length > 0);
    const countryCounts = new Map<string, number>();
    for (const a of articles) for (const c of detectCountries(a)) countryCounts.set(c.code, (countryCounts.get(c.code) ?? 0) + 1);
    const topCountries = [...countryCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([code, count]) => ({ country: COUNTRIES.find((c) => c.code === code)!, count }));
    return { hero, breaking, grid, latest, edition: editions[0], analyses, bySector, topCountries };
  }, [articles, featured.data, categories]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <TopBar>
        <Segmented options={MODES} value={mode} onChange={setMode} />
      </TopBar>
      {mode === 'all' ? (
        <FlatList
          data={articles.slice(0, limit)}
          keyExtractor={(a) => String(a.id)}
          contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
          ItemSeparatorComponent={() => <Divider />}
          onEndReached={() => setLimit((l) => (l < articles.length ? l + PAGE : l))}
          onEndReachedThreshold={0.5}
          refreshControl={<RefreshControl refreshing={isRefetching} tintColor={colors.accent} onRefresh={() => void refetch()} />}
          ListEmptyComponent={
            isLoading ? <Loading /> : error ? <ErrorState message={(error as Error).message} onRetry={refetch} /> : undefined
          }
          renderItem={({ item }) => <RowCard article={item} category={categoryOf(item.categoryId)} />}
        />
      ) : (
      <ScrollView
        contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            tintColor={colors.accent}
            onRefresh={() => {
              refetch();
              featured.refetch();
              markets.refetch();
              magazines.refetch();
            }}
          />
        }>
        {sections.breaking.length > 0 && (
          <Link href={`/article/${sections.breaking[0].id}`} asChild>
            <Pressable
              accessibilityRole="link"
              style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: Brand.red, paddingHorizontal: Space.lg, paddingVertical: 10, gap: Space.sm }}>
              <View style={{ backgroundColor: '#FFFFFF', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 2 }}>
                <Txt variant="kicker" style={{ color: Brand.red, fontSize: 10 }}>
                  Breaking
                </Txt>
              </View>
              <Txt variant="label" tone="inverse" numberOfLines={1} style={{ flex: 1 }}>
                {localized(sections.breaking[0], 'title')}
              </Txt>
              <Ionicons name="chevron-forward" size={16} color="#FFFFFF" />
            </Pressable>
          </Link>
        )}

        {isLoading && !articles.length ? (
          <Loading />
        ) : error && !articles.length ? (
          <ErrorState message={(error as Error).message} onRetry={refetch} />
        ) : (
          <>
            {sections.hero && <HeroCard article={sections.hero} category={categoryOf(sections.hero.categoryId)} />}
            <ArticleGrid articles={sections.grid} categoryOf={categoryOf} />

            {markets.data && markets.data.length > 0 && (
              <>
                <SectionHeader title="Marchés" href="/markets" />
                <MarketStrip prices={markets.data} />
              </>
            )}

            <SectionHeader title="Dernières actualités" href="/news" />
            {sections.latest.map((a, i) => (
              <View key={a.id}>
                {i > 0 && <Divider />}
                <RowCard article={a} category={categoryOf(a.categoryId)} />
              </View>
            ))}

            {sections.edition && (
              <>
                <SectionHeader title="Édition quotidienne" href="/editions" action="Archives" />
                <Link href={`/edition/${dayKey(sections.edition.date)}`} asChild>
                  <Pressable
                    accessibilityRole="link"
                    style={{
                      marginHorizontal: Space.lg,
                      padding: Space.lg,
                      borderRadius: Radius.md,
                      backgroundColor: colors.text,
                      gap: 6,
                    }}>
                    <Txt variant="kicker" style={{ color: Brand.red }}>
                      LE BRIEF · Édition
                    </Txt>
                    <Txt variant="headline" style={{ color: colors.background }}>
                      {formatLongDate(sections.edition.date)}
                    </Txt>
                    <Txt variant="caption" style={{ color: colors.background, opacity: 0.75 }}>
                      {sections.edition.articles.length} article{sections.edition.articles.length > 1 ? 's' : ''} · Lire l'édition ›
                    </Txt>
                  </Pressable>
                </Link>
              </>
            )}

            {sections.analyses.length > 0 && (
              <>
                <SectionHeader title="Analyses stratégiques" />
                {sections.analyses.map((a, i) => (
                  <NumberedCard key={a.id} article={a} index={i} />
                ))}
              </>
            )}

            {magazines.data && magazines.data.length > 0 && (
              <>
                <SectionHeader title="LE BRIEF Magazine" href="/magazine" action="Bibliothèque" />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: Space.lg, gap: Space.lg }}>
                  {magazines.data.slice(0, 6).map((m) => (
                    <MagazineCover key={m.id} magazine={m} />
                  ))}
                </ScrollView>
              </>
            )}

            {sections.bySector.map(({ category, items }) => (
              <View key={category.id}>
                <SectionHeader title={category.nameFr} href={`/category/${category.slug}`} />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: Space.lg, gap: Space.lg }}>
                  {items.map((a) => (
                    <TileCard key={a.id} article={a} />
                  ))}
                </ScrollView>
              </View>
            ))}

            {sections.topCountries.length > 0 && (
              <>
                <SectionHeader title="Par pays" href="/news" />
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm, paddingHorizontal: Space.lg }}>
                  {sections.topCountries.map(({ country, count }) => (
                    <Link key={country.code} href={{ pathname: '/news', params: { country: country.code } }} asChild>
                      <Pressable
                        accessibilityRole="link"
                        style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: Radius.sm, backgroundColor: colors.surface }}>
                        <Txt variant="label">
                          {country.name} <Txt variant="caption" tone="muted">{count}</Txt>
                        </Txt>
                      </Pressable>
                    </Link>
                  ))}
                </View>
              </>
            )}
          </>
        )}
      </ScrollView>
      )}
    </View>
  );
}
