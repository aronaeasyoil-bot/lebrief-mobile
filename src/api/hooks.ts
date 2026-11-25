import { useMutation, useQuery } from '@tanstack/react-query';

import { trpcMutation, trpcQuery } from './client';
import type { Article, Category, EventItem, Magazine, MarketPrice } from './types';
import { sortByDateDesc } from '@/lib/article';

const MIN = 60 * 1000;

export const queryKeys = {
  categories: ['categories'] as const,
  articles: ['articles', 'published'] as const,
  featured: ['articles', 'featured'] as const,
  article: (id: number) => ['articles', 'byId', id] as const,
  search: (q: string) => ['articles', 'search', q] as const,
  magazines: ['magazines'] as const,
  magazine: (id: number) => ['magazines', id] as const,
  markets: ['markets'] as const,
  events: ['events'] as const,
};

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: () => trpcQuery<Category[]>('categories.list'),
    staleTime: 60 * MIN,
  });
}

/** All published articles, newest first. The website endpoint is not paginated. */
export function usePublishedArticles() {
  return useQuery({
    queryKey: queryKeys.articles,
    queryFn: async () => sortByDateDesc(await trpcQuery<Article[]>('articles.published', {})),
    staleTime: 5 * MIN,
  });
}

export function useFeaturedArticles() {
  return useQuery({
    queryKey: queryKeys.featured,
    queryFn: () => trpcQuery<Article[]>('articles.featured', {}),
    staleTime: 5 * MIN,
  });
}

export function useArticle(id: number) {
  return useQuery({
    queryKey: queryKeys.article(id),
    queryFn: () => trpcQuery<Article | undefined>('articles.byId', { id }),
    enabled: Number.isFinite(id) && id > 0,
    staleTime: 10 * MIN,
  });
}

export function useSearch(query: string) {
  const q = query.trim();
  return useQuery({
    queryKey: queryKeys.search(q),
    queryFn: async () => sortByDateDesc(await trpcQuery<Article[]>('articles.search', { query: q })),
    enabled: q.length >= 2,
    staleTime: 2 * MIN,
  });
}

export function useMagazines() {
  return useQuery({
    queryKey: queryKeys.magazines,
    queryFn: () => trpcQuery<Magazine[]>('magazines.list'),
    staleTime: 30 * MIN,
  });
}

export function useMagazine(id: number) {
  return useQuery({
    queryKey: queryKeys.magazine(id),
    queryFn: () => trpcQuery<Magazine | null>('magazines.byId', { id }),
    enabled: Number.isFinite(id) && id > 0,
  });
}

export function useMarketPrices() {
  return useQuery({
    queryKey: queryKeys.markets,
    queryFn: () => trpcQuery<MarketPrice[]>('marketPrices.current'),
    staleTime: 5 * MIN,
    refetchInterval: 10 * MIN,
  });
}

export function useEvents() {
  return useQuery({
    queryKey: queryKeys.events,
    queryFn: () => trpcQuery<EventItem[]>('events.published'),
    staleTime: 30 * MIN,
  });
}

export function useNewsletterSubscribe() {
  return useMutation({
    mutationFn: (input: { email: string; language?: 'fr' | 'en' | 'ar' }) =>
      trpcMutation<unknown>('newsletter.subscribe', input),
  });
}
