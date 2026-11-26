import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { Palette, type Colors } from '@/theme';
import type { Article } from '@/api/types';

export type ThemeMode = 'system' | 'light' | 'dark';

export interface NotificationPrefs {
  enabled: boolean;
  breaking: boolean;
  dailyEdition: boolean;
  magazine: boolean;
  analyses: boolean;
  countries: string[];
  categories: string[];
}

export interface SavedArticle {
  /** Snapshot of the article, so it can be read offline. */
  article: Article;
  savedAt: string;
}

interface Stored {
  themeMode: ThemeMode;
  textScale: number;
  notifications: NotificationPrefs;
  bookmarks: Record<string, SavedArticle>;
  onboarded: boolean;
  /** True once the reader picked an appearance; until then the app stays light. */
  themeChosen?: boolean;
}

const KEY = 'lebrief.preferences.v1';

const defaults: Stored = {
  themeMode: 'light',
  textScale: 1,
  notifications: {
    enabled: false,
    breaking: true,
    dailyEdition: true,
    magazine: true,
    analyses: false,
    countries: [],
    categories: [],
  },
  bookmarks: {},
  onboarded: false,
};

export const TEXT_SCALES = [0.9, 1, 1.15, 1.3, 1.5] as const;

interface PreferencesValue extends Stored {
  ready: boolean;
  scheme: 'light' | 'dark';
  colors: Colors;
  setThemeMode: (m: ThemeMode) => void;
  setTextScale: (s: number) => void;
  setNotifications: (patch: Partial<NotificationPrefs>) => void;
  isBookmarked: (id: number) => boolean;
  toggleBookmark: (article: Article) => boolean;
  removeBookmark: (id: number) => void;
  setOnboarded: () => void;
}

const Ctx = createContext<PreferencesValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [state, setState] = useState<Stored>(defaults);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<Stored>;
          setState({
            ...defaults,
            ...parsed,
            themeMode: parsed.themeChosen ? (parsed.themeMode ?? defaults.themeMode) : defaults.themeMode,
            notifications: { ...defaults.notifications, ...parsed.notifications },
          });
        }
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  const update = useCallback((fn: (s: Stored) => Stored) => {
    setState((prev) => {
      const next = fn(prev);
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  }, []);

  const scheme: 'light' | 'dark' =
    state.themeMode === 'system' ? (system === 'dark' ? 'dark' : 'light') : state.themeMode;

  const value = useMemo<PreferencesValue>(
    () => ({
      ...state,
      ready,
      scheme,
      colors: Palette[scheme],
      setThemeMode: (themeMode) => update((s) => ({ ...s, themeMode, themeChosen: true })),
      setTextScale: (textScale) => update((s) => ({ ...s, textScale })),
      setNotifications: (patch) => update((s) => ({ ...s, notifications: { ...s.notifications, ...patch } })),
      isBookmarked: (id) => !!state.bookmarks[String(id)],
      toggleBookmark: (article) => {
        const key = String(article.id);
        const willSave = !state.bookmarks[key];
        update((s) => {
          const bookmarks = { ...s.bookmarks };
          if (bookmarks[key]) delete bookmarks[key];
          else bookmarks[key] = { article, savedAt: new Date().toISOString() };
          return { ...s, bookmarks };
        });
        return willSave;
      },
      removeBookmark: (id) =>
        update((s) => {
          const bookmarks = { ...s.bookmarks };
          delete bookmarks[String(id)];
          return { ...s, bookmarks };
        }),
      setOnboarded: () => update((s) => ({ ...s, onboarded: true })),
    }),
    [state, ready, scheme, update],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePreferences() {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePreferences must be used inside PreferencesProvider');
  return v;
}

export function useColors() {
  return usePreferences().colors;
}
