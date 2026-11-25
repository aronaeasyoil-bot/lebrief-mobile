import { describe, expect, it } from 'vitest';

import type { Article } from '@/api/types';
import {
  dayKey,
  formatRelative,
  groupEditions,
  localized,
  parseTags,
  readingMinutes,
  sortByDateDesc,
  splitParagraphs,
} from '@/lib/article';
import { detectCountries } from '@/lib/countries';
import { formatChange, isIndicative } from '@/lib/market';

const base: Article = {
  id: 1,
  categoryId: 1,
  featured: false,
  published: true,
  language: 'all',
  createdAt: '2026-11-20T08:00:00.000Z',
  updatedAt: '2026-11-20T08:00:00.000Z',
};

const art = (patch: Partial<Article>): Article => ({ ...base, ...patch });

describe('localized', () => {
  it('falls back to French then English', () => {
    expect(localized(art({ titleEn: 'Hello', titleFr: 'Bonjour' }), 'title', 'en')).toBe('Hello');
    expect(localized(art({ titleFr: 'Bonjour' }), 'title', 'en')).toBe('Bonjour');
    expect(localized(art({ titleEn: 'Hello', titleFr: '  ' }), 'title', 'fr')).toBe('Hello');
  });
});

describe('reading helpers', () => {
  it('estimates reading time with a one minute floor', () => {
    expect(readingMinutes('mot')).toBe(1);
    expect(readingMinutes(Array(660).fill('mot').join(' '))).toBe(3);
  });

  it('splits paragraphs on blank lines', () => {
    expect(splitParagraphs('A\n\nB\r\n\r\nC')).toEqual(['A', 'B', 'C']);
  });

  it('parses tags with mixed separators', () => {
    expect(parseTags('#pétrole, Sénégal; gaz | ')).toEqual(['pétrole', 'Sénégal', 'gaz']);
  });
});

describe('editions', () => {
  it('groups articles by local publication day, newest first', () => {
    const list = [
      art({ id: 1, publishedAt: new Date(2026, 10, 24, 9) }),
      art({ id: 2, publishedAt: new Date(2026, 10, 25, 7) }),
      art({ id: 3, publishedAt: new Date(2026, 10, 25, 18) }),
    ];
    const eds = groupEditions(list);
    expect(eds.map((e) => e.key)).toEqual(['2026-11-25', '2026-11-24']);
    expect(eds[0].articles.map((a) => a.id).sort()).toEqual([2, 3]);
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('sorts by publication date, falling back to creation date', () => {
    const sorted = sortByDateDesc([
      art({ id: 1, publishedAt: null, createdAt: '2026-11-01T00:00:00Z' }),
      art({ id: 2, publishedAt: '2026-11-10T00:00:00Z' }),
    ]);
    expect(sorted.map((a) => a.id)).toEqual([2, 1]);
  });

  it('formats relative times in French', () => {
    const now = new Date('2026-11-25T12:00:00Z');
    expect(formatRelative(new Date('2026-11-25T11:55:00Z'), now)).toBe('Il y a 5 min');
    expect(formatRelative(new Date('2026-11-25T09:00:00Z'), now)).toBe('Il y a 3 h');
  });
});

describe('country detection', () => {
  it('detects countries from tags and titles, accent-insensitive', () => {
    const a = art({ id: 101, titleFr: 'Le Senegal lance son premier baril', tags: 'Sangomar, pétrole' });
    expect(detectCountries(a).map((c) => c.code)).toEqual(['SN']);
  });

  it('does not confuse Niger and Nigeria', () => {
    const a = art({ id: 102, titleFr: 'Nigeria : Dangote augmente sa production' });
    expect(detectCountries(a).map((c) => c.code)).toEqual(['NG']);
  });

  it('prefers Guinée équatoriale over Guinée', () => {
    const a = art({ id: 103, titleFr: 'La Guinée équatoriale relance le gaz' });
    expect(detectCountries(a).map((c) => c.code)).toEqual(['GQ']);
  });
});

describe('market data honesty', () => {
  const now = new Date('2026-11-25T12:00:00Z');
  const p = { code: 'X', name: 'Brent', price: 80, change: 1.2, decimals: 2, unit: '$/bbl' };

  it('flags static seed prices as indicative', () => {
    expect(isIndicative({ ...p, sourceLabel: 'Dernier prix connu', updatedAt: now.toISOString() }, now)).toBe(true);
  });

  it('flags prices older than 48 hours as indicative', () => {
    expect(isIndicative({ ...p, sourceLabel: 'Yahoo Finance', sourceUrl: 'https://x', updatedAt: '2026-11-20T00:00:00Z' }, now)).toBe(true);
    expect(isIndicative({ ...p, sourceLabel: 'Yahoo Finance', sourceUrl: 'https://x', updatedAt: '2026-11-25T08:00:00Z' }, now)).toBe(false);
  });

  it('formats signed changes', () => {
    expect(formatChange(1.234)).toBe('+1,23 %');
    expect(formatChange(-0.5)).toBe('−0,50 %');
  });
});
