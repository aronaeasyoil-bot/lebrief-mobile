import type { Article, Category, Language } from '@/api/types';

type Localized = 'title' | 'excerpt' | 'content';

/** Returns the field in the requested language, falling back to FR, EN then AR. */
export function localized(article: Article, field: Localized, lang: Language = 'fr'): string {
  const order: Language[] = [lang, 'fr', 'en', 'ar'];
  for (const l of order) {
    const key = `${field}${l[0].toUpperCase()}${l[1]}` as keyof Article;
    const value = article[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

export function categoryName(category: Category | undefined, lang: Language = 'fr'): string {
  if (!category) return '';
  return (lang === 'en' ? category.nameEn : lang === 'ar' ? category.nameAr : category.nameFr) || category.nameFr;
}

export function toDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function articleDate(article: Article): Date | null {
  return toDate(article.publishedAt) ?? toDate(article.createdAt);
}

export function sortByDateDesc(list: Article[]): Article[] {
  return [...list].sort((a, b) => (articleDate(b)?.getTime() ?? 0) - (articleDate(a)?.getTime() ?? 0));
}

/** Estimated reading time at 220 words per minute, minimum one minute. */
export function readingMinutes(text: string): number {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function splitParagraphs(text: string): string[] {
  return text
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}|\n(?=\s*[-•])/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function parseTags(tags?: string): string[] {
  if (!tags) return [];
  return tags
    .split(/[,;|]/)
    .map((t) => t.trim().replace(/^#/, ''))
    .filter(Boolean);
}

/** Tags meant for readers (edition markers and internal slugs removed). */
export function displayTags(tags?: string): string[] {
  return parseTags(tags).filter((t) => !/^(é|e)dition\b|^edition-|:/i.test(t));
}

/** Local calendar key (YYYY-MM-DD) used to group articles into daily editions. */
export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDayKey(key: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}


const MONTHS = ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'];

/**
 * Reads the edition the newsroom assigned to an article through its tags:
 * "Édition du 25 novembre 2026" or "edition-2026-10-28-dix-actualites".
 */
export function editionKeyFromTags(tags?: string): string | null {
  for (const raw of parseTags(tags)) {
    const t = raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const slug = /^edition-(\d{4})-(\d{2})-(\d{2})/.exec(t);
    if (slug) return `${slug[1]}-${slug[2]}-${slug[3]}`;
    const text = /^edition du (\d{1,2})(?:er)? ([a-z]+) (\d{4})$/.exec(t);
    if (text) {
      const month = MONTHS.indexOf(text[2]);
      if (month >= 0) return `${text[3]}-${String(month + 1).padStart(2, '0')}-${text[1].padStart(2, '0')}`;
    }
  }
  return null;
}

export interface Edition {
  key: string;
  date: Date;
  articles: Article[];
}

/**
 * Daily editions. The newsroom tags each article with its edition
 * ("Édition du 25 novembre 2026"); that tag wins. Articles without it are
 * grouped by publication day. Every article published from the admin
 * therefore appears automatically in the right edition.
 */
export function groupEditions(articles: Article[]): Edition[] {
  const map = new Map<string, Edition>();
  for (const a of articles) {
    const d = articleDate(a);
    const key = editionKeyFromTags(a.tags) ?? (d ? dayKey(d) : null);
    if (!key) continue;
    const ed = map.get(key) ?? { key, date: parseDayKey(key)!, articles: [] };
    ed.articles.push(a);
    map.set(key, ed);
  }
  return [...map.values()].sort((a, b) => b.date.getTime() - a.date.getTime());
}

const dateFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const longDateFmt = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const timeFmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });

export function formatDate(date: Date | null): string {
  return date ? dateFmt.format(date) : '';
}

export function formatLongDate(date: Date | null): string {
  if (!date) return '';
  const s = longDateFmt.format(date);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** "Il y a 5 min", "Il y a 3 h", or a date for older items. */
export function formatRelative(date: Date | null, now = new Date()): string {
  if (!date) return '';
  const diff = (now.getTime() - date.getTime()) / 1000;
  if (diff < 60) return "À l'instant";
  if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`;
  if (diff < 172800) return `Hier, ${timeFmt.format(date)}`;
  return formatDate(date);
}

export function isRecent(date: Date | null, hours: number, now = new Date()): boolean {
  return !!date && now.getTime() - date.getTime() <= hours * 3600 * 1000;
}
