import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { focusManager, onlineManager, QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { useEffect, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';
import { parse, stringify } from 'superjson';

const DAY = 24 * 60 * 60 * 1000;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Keep content for a week so recently loaded articles stay readable offline.
      gcTime: 7 * DAY,
      retry: 2,
      networkMode: 'offlineFirst',
    },
  },
});

const persister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'lebrief.query-cache.v1',
  throttleTime: 2000,
  serialize: (data) => stringify(data),
  deserialize: (data) => parse(data),
});

export function QueryProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = AppState.addEventListener('change', (status) => focusManager.setFocused(status === 'active'));
    return () => sub.remove();
  }, []);

  useEffect(() => {
    // Lightweight online detection: React Query re-checks on each successful or failed request.
    onlineManager.setOnline(true);
  }, []);

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister,
        maxAge: 7 * DAY,
        buster: 'v1',
        dehydrateOptions: {
          // Search results are not worth persisting.
          shouldDehydrateQuery: (q) => q.state.status === 'success' && q.queryKey[1] !== 'search',
        },
      }}>
      {children}
    </PersistQueryClientProvider>
  );
}
