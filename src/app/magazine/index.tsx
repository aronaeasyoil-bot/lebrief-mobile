import { useWindowDimensions, FlatList, RefreshControl, View } from 'react-native';

import { useMagazines } from '@/api/hooks';
import { MagazineCover } from '@/components/magazine-cover';
import { Empty, ErrorState, Loading } from '@/components/states';
import { Txt } from '@/components/text';
import { useColors } from '@/state/preferences';
import { Space } from '@/theme';

export default function MagazineLibrary() {
  const colors = useColors();
  const { width } = useWindowDimensions();
  const { data, isLoading, error, refetch, isRefetching } = useMagazines();
  const columns = width >= 700 ? 4 : 2;
  const itemWidth = (Math.min(width, 1000) - Space.lg * 2 - Space.lg * (columns - 1)) / columns;
  const [latest, ...rest] = data ?? [];

  return (
    <FlatList
      key={columns}
      data={rest}
      numColumns={columns}
      keyExtractor={(m) => String(m.id)}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={colors.accent} />}
      columnWrapperStyle={{ gap: Space.lg, paddingHorizontal: Space.lg }}
      contentContainerStyle={{ gap: Space.xl, paddingBottom: Space.xxl }}
      ListHeaderComponent={
        latest ? (
          <View style={{ padding: Space.lg, gap: Space.md, alignItems: 'center', backgroundColor: colors.surface }}>
            <Txt variant="kicker" tone="accent">
              Dernier numéro
            </Txt>
            <MagazineCover magazine={latest} width={Math.min(220, width * 0.55)} />
            {rest.length > 0 && (
              <Txt variant="kicker" style={{ alignSelf: 'flex-start', marginTop: Space.lg }}>
                Archives
              </Txt>
            )}
          </View>
        ) : undefined
      }
      renderItem={({ item }) => <MagazineCover magazine={item} width={itemWidth} />}
      ListEmptyComponent={
        latest ? undefined : isLoading ? <Loading /> : error ? <ErrorState message={(error as Error).message} onRetry={refetch} /> : <Empty icon="book-outline" title="Aucun magazine" />
      }
    />
  );
}
