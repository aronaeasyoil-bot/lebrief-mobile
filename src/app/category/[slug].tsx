import { Stack, useLocalSearchParams } from 'expo-router';
import { FlatList, RefreshControl } from 'react-native';

import { HeroCard, RowCard } from '@/components/article-card';
import { Divider } from '@/components/section';
import { Empty, Loading } from '@/components/states';
import { useCatalog } from '@/lib/use-catalog';
import { useColors } from '@/state/preferences';
import { Space } from '@/theme';

export default function CategoryScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const colors = useColors();
  const { articles, categories, isLoading, refetch, isRefetching } = useCatalog();
  const category = categories.find((c) => c.slug === slug);
  const list = category ? articles.filter((a) => a.categoryId === category.id) : [];
  const [first, ...rest] = list;

  return (
    <>
      <Stack.Screen options={{ title: category?.nameFr ?? '' }} />
      <FlatList
        data={rest}
        keyExtractor={(a) => String(a.id)}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.accent} />}
        ItemSeparatorComponent={() => <Divider />}
        ListHeaderComponent={first ? <HeroCard article={first} category={category} /> : undefined}
        ListHeaderComponentStyle={{ paddingVertical: Space.lg }}
        renderItem={({ item }) => <RowCard article={item} category={category} />}
        ListEmptyComponent={first ? undefined : isLoading ? <Loading /> : <Empty title="Aucun article dans cette rubrique" />}
        contentContainerStyle={{ paddingBottom: Space.xxl }}
      />
    </>
  );
}
