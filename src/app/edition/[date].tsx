import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, View } from 'react-native';

import { HeroCard, RowCard } from '@/components/article-card';
import { Divider } from '@/components/section';
import { Empty, Loading } from '@/components/states';
import { Txt } from '@/components/text';
import { groupEditions, formatLongDate, parseDayKey } from '@/lib/article';
import { useCatalog } from '@/lib/use-catalog';
import { Space } from '@/theme';

export default function EditionScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const { articles, categoryOf, isLoading } = useCatalog();
  const edition = useMemo(() => groupEditions(articles).find((e) => e.key === date), [articles, date]);
  const day = parseDayKey(date ?? '');

  return (
    <>
      <Stack.Screen options={{ title: day ? formatLongDate(day) : 'Édition' }} />
      <FlatList
        data={edition?.articles.slice(1) ?? []}
        keyExtractor={(a) => String(a.id)}
        ItemSeparatorComponent={() => <Divider />}
        ListHeaderComponent={
          edition ? (
            <View style={{ paddingVertical: Space.lg, gap: Space.lg }}>
              <View style={{ paddingHorizontal: Space.lg }}>
                <Txt variant="kicker" tone="accent">
                  Édition du jour
                </Txt>
                <Txt variant="display">{formatLongDate(edition.date)}</Txt>
                <Txt variant="caption" tone="muted">
                  {edition.articles.length} article{edition.articles.length > 1 ? 's' : ''}
                </Txt>
              </View>
              <HeroCard article={edition.articles[0]} category={categoryOf(edition.articles[0].categoryId)} />
              <Divider />
            </View>
          ) : undefined
        }
        renderItem={({ item }) => <RowCard article={item} category={categoryOf(item.categoryId)} />}
        ListEmptyComponent={isLoading ? <Loading /> : edition ? undefined : <Empty icon="calendar-outline" title="Édition introuvable" />}
        contentContainerStyle={{ paddingBottom: Space.xxl }}
      />
    </>
  );
}
