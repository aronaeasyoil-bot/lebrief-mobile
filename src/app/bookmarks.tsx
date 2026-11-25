import { FlatList } from 'react-native';

import { RowCard } from '@/components/article-card';
import { Divider } from '@/components/section';
import { Empty } from '@/components/states';
import { useCatalog } from '@/lib/use-catalog';
import { usePreferences } from '@/state/preferences';
import { Space } from '@/theme';

export default function Bookmarks() {
  const { bookmarks } = usePreferences();
  const { categoryOf } = useCatalog();
  const list = Object.values(bookmarks).sort((a, b) => b.savedAt.localeCompare(a.savedAt));

  return (
    <FlatList
      data={list}
      keyExtractor={(b) => String(b.article.id)}
      ItemSeparatorComponent={() => <Divider />}
      renderItem={({ item }) => <RowCard article={item.article} category={categoryOf(item.article.categoryId)} />}
      ListEmptyComponent={
        <Empty
          icon="bookmark-outline"
          title="Aucun favori"
          text="Touchez l'icône signet d'un article pour l'enregistrer. Vos favoris restent lisibles hors connexion."
        />
      }
      contentContainerStyle={{ paddingVertical: Space.sm }}
    />
  );
}
