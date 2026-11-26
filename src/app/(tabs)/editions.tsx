import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, View } from 'react-native';

import { TAB_BAR_SPACE, TopBar } from '@/components/screen';
import { Chip, Divider } from '@/components/section';
import { Empty, ErrorState, Loading } from '@/components/states';
import { Txt } from '@/components/text';
import { dayKey, formatLongDate, groupEditions, localized } from '@/lib/article';
import { useCatalog } from '@/lib/use-catalog';
import { useColors, usePreferences } from '@/state/preferences';
import { Brand, Radius, Space } from '@/theme';

const monthFmt = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });

export default function Editions() {
  const colors = useColors();
  const { bookmarks } = usePreferences();
  const { articles, isLoading, error, refetch, isRefetching } = useCatalog();
  const editions = useMemo(() => groupEditions(articles), [articles]);
  const months = useMemo(() => [...new Set(editions.map((e) => monthFmt.format(e.date)))], [editions]);
  const [month, setMonth] = useState<string | null>(null);
  const [savedOnly, setSavedOnly] = useState(false);

  const savedIds = useMemo(() => new Set(Object.keys(bookmarks).map(Number)), [bookmarks]);
  const list = editions.filter(
    (e) => (!month || monthFmt.format(e.date) === month) && (!savedOnly || e.articles.some((a) => savedIds.has(a.id))),
  );
  const today = editions[0];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <TopBar title="Éditions" />
      <FlatList
        data={list}
        keyExtractor={(e) => e.key}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.accent} />}
        ItemSeparatorComponent={() => <Divider />}
        ListHeaderComponent={
          <View style={{ gap: Space.md, paddingVertical: Space.md }}>
            {today && (
              <Link href={`/edition/${today.key}`} asChild>
                <Pressable
                  accessibilityRole="link"
                  style={{ marginHorizontal: Space.lg, padding: Space.xl, borderRadius: Radius.lg, backgroundColor: Brand.black, gap: Space.sm }}>
                  <Txt variant="kicker" style={{ color: Brand.red }}>
                    Dernière édition
                  </Txt>
                  <Txt variant="display" tone="inverse">
                    {formatLongDate(today.date)}
                  </Txt>
                  {today.articles.slice(0, 3).map((a) => (
                    <Txt key={a.id} tone="inverse" numberOfLines={1} style={{ opacity: 0.85 }}>
                      • {localized(a, 'title')}
                    </Txt>
                  ))}
                  <Txt variant="label" style={{ color: Brand.red, marginTop: Space.sm }}>
                    Lire l'édition ({today.articles.length}) ›
                  </Txt>
                </Pressable>
              </Link>
            )}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm, paddingHorizontal: Space.lg }}>
              <Chip label="Toutes" active={!month && !savedOnly} onPress={() => { setMonth(null); setSavedOnly(false); }} />
              <Chip label="Avec mes favoris" active={savedOnly} onPress={() => setSavedOnly(!savedOnly)} />
              {months.slice(0, 12).map((m) => (
                <Chip key={m} label={m} active={month === m} onPress={() => setMonth(month === m ? null : m)} />
              ))}
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <Link href={`/edition/${dayKey(item.date)}`} asChild>
            <Pressable accessibilityRole="link" style={{ paddingHorizontal: Space.lg, paddingVertical: Space.md, gap: 4 }}>
              <Txt variant="title">{formatLongDate(item.date)}</Txt>
              <Txt variant="caption" tone="muted" numberOfLines={1}>
                {item.articles.length} article{item.articles.length > 1 ? 's' : ''} · {localized(item.articles[0], 'title')}
              </Txt>
            </Pressable>
          </Link>
        )}
        ListEmptyComponent={
          isLoading ? <Loading /> : error ? <ErrorState message={(error as Error).message} onRetry={refetch} /> : <Empty icon="calendar-outline" title="Aucune édition" />
        }
        contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
      />
    </View>
  );
}
