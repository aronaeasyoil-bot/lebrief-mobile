import { useMemo } from 'react';

import { useCategories, usePublishedArticles } from '@/api/hooks';
import type { Category } from '@/api/types';

/** Published articles plus a category lookup, shared by most screens. */
export function useCatalog() {
  const articles = usePublishedArticles();
  const categories = useCategories();
  const byId = useMemo(() => {
    const m = new Map<number, Category>();
    for (const c of categories.data ?? []) m.set(c.id, c);
    return m;
  }, [categories.data]);
  const sortedCategories = useMemo(
    () => [...(categories.data ?? [])].sort((a, b) => a.sortOrder - b.sortOrder),
    [categories.data],
  );
  return {
    articles: articles.data ?? [],
    categories: sortedCategories,
    categoryOf: (id: number) => byId.get(id),
    isLoading: articles.isLoading,
    error: articles.error,
    isRefetching: articles.isRefetching || categories.isRefetching,
    refetch: async () => {
      await Promise.all([articles.refetch(), categories.refetch()]);
    },
  };
}
