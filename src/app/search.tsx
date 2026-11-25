import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { FlatList, TextInput, View } from 'react-native';

import { useSearch } from '@/api/hooks';
import { RowCard } from '@/components/article-card';
import { Divider } from '@/components/section';
import { Empty, ErrorState, Loading } from '@/components/states';
import { useCatalog } from '@/lib/use-catalog';
import { useColors } from '@/state/preferences';
import { Radius, Space } from '@/theme';

export default function SearchScreen() {
  const colors = useColors();
  const { categoryOf } = useCatalog();
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setQuery(text), 350);
    return () => clearTimeout(t);
  }, [text]);

  const { data, isFetching, error, refetch } = useSearch(query);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: Space.sm,
          margin: Space.lg,
          paddingHorizontal: Space.md,
          borderRadius: Radius.md,
          backgroundColor: colors.surface,
        }}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={text}
          onChangeText={setText}
          autoFocus
          placeholder="Pays, entreprise, secteur…"
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
          accessibilityLabel="Rechercher un article"
          style={{ flex: 1, paddingVertical: 12, fontSize: 16, color: colors.text }}
        />
      </View>
      <FlatList
        data={query.trim().length >= 2 ? (data ?? []) : []}
        keyExtractor={(a) => String(a.id)}
        keyboardDismissMode="on-drag"
        ItemSeparatorComponent={() => <Divider />}
        renderItem={({ item }) => <RowCard article={item} category={categoryOf(item.categoryId)} />}
        ListEmptyComponent={
          query.trim().length < 2 ? (
            <Empty icon="search-outline" title="Rechercher dans LE BRIEF" text="Saisissez au moins deux caractères." />
          ) : isFetching ? (
            <Loading label="Recherche…" />
          ) : error ? (
            <ErrorState message={(error as Error).message} onRetry={refetch} />
          ) : (
            <Empty title="Aucun résultat" text={`Aucun article pour « ${query} ».`} />
          )
        }
      />
    </View>
  );
}
