import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, Share, View } from 'react-native';

import type { Article, Category } from '@/api/types';
import { SITE_URL } from '@/api/config';
import { articleDate, categoryName, formatRelative, localized } from '@/lib/article';
import { primaryCountry } from '@/lib/countries';
import { useColors, usePreferences } from '@/state/preferences';
import { Brand, Radius, Space } from '@/theme';
import { Txt } from './text';

interface Props {
  article: Article;
  category?: Category;
}

const blurhash = 'L03IYJj[00fQ00fQ~qfQ00fQ_3fQ';

/** Small red square shown before the title of subscriber-only articles. */
function PremiumMark({ size = 20 }: { size?: number }) {
  return (
    <View
      accessibilityLabel="Article réservé aux abonnés"
      style={{
        width: size,
        height: size,
        borderRadius: 4,
        backgroundColor: Brand.red,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 6,
        marginTop: 3,
      }}>
      <Ionicons name="lock-closed" size={size * 0.6} color="#FFFFFF" />
    </View>
  );
}

/** Title with the premium mark inline, the way news apps flag paywalled stories. */
function Title({ article, variant, lines }: { article: Article; variant: 'display' | 'headline' | 'title'; lines?: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
      {article.isPremium ? <PremiumMark size={variant === 'title' ? 17 : 22} /> : null}
      <Txt variant={variant} numberOfLines={lines} style={{ flex: 1 }}>
        {localized(article, 'title')}
      </Txt>
    </View>
  );
}

function Kicker({ article, category }: Props) {
  const label = categoryName(category) || primaryCountry(article)?.name;
  if (!label) return null;
  return (
    <Txt variant="kicker" tone="accent" numberOfLines={1}>
      {label}
    </Txt>
  );
}

export function BookmarkButton({ article, size = 22 }: { article: Article; size?: number }) {
  const colors = useColors();
  const { isBookmarked, toggleBookmark } = usePreferences();
  const saved = isBookmarked(article.id);
  return (
    <Pressable
      hitSlop={10}
      onPress={() => toggleBookmark(article)}
      accessibilityRole="button"
      accessibilityState={{ selected: saved }}
      accessibilityLabel={saved ? 'Retirer des favoris' : 'Enregistrer pour lire plus tard'}>
      <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={size} color={saved ? colors.accent : colors.textMuted} />
    </Pressable>
  );
}

function ShareButton({ article }: { article: Article }) {
  const colors = useColors();
  return (
    <Pressable
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel="Partager"
      onPress={() => {
        const title = localized(article, 'title');
        const url = `${SITE_URL}/article/${article.id}`;
        Share.share({ message: `${title}\n${url}`, url, title }).catch(() => {});
      }}>
      <Ionicons name="share-outline" size={22} color={colors.textMuted} />
    </Pressable>
  );
}

/** Footer line: section and time on the left, actions on the right. */
function Footer({ article, category, actions = true }: Props & { actions?: boolean }) {
  const label = [categoryName(category), formatRelative(articleDate(article))].filter(Boolean).join(' · ');
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.md }}>
      <Txt variant="caption" tone="muted" numberOfLines={1} style={{ flex: 1, fontSize: 14 }}>
        {label}
      </Txt>
      {actions ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.lg }}>
          <ShareButton article={article} />
          <BookmarkButton article={article} />
        </View>
      ) : null}
    </View>
  );
}

/** Lead story: edge-to-edge photo, large serif headline, actions underneath. */
export function HeroCard({ article, category }: Props) {
  const colors = useColors();
  const title = localized(article, 'title');
  const excerpt = localized(article, 'excerpt');
  return (
    <View>
      <Link href={`/article/${article.id}`} asChild>
        <Pressable accessibilityRole="link" accessibilityLabel={title}>
          {article.imageUrl ? (
            <Image
              source={article.imageUrl}
              placeholder={{ blurhash }}
              contentFit="cover"
              transition={250}
              style={{ width: '100%', aspectRatio: 3 / 2, backgroundColor: colors.surface }}
              accessibilityIgnoresInvertColors
            />
          ) : null}
          <View style={{ paddingHorizontal: Space.lg, paddingTop: Space.lg, gap: Space.sm }}>
            <Title article={article} variant="display" />
            {excerpt ? (
              <Txt tone="secondary" numberOfLines={3} style={{ fontSize: 16, lineHeight: 23 }}>
                {excerpt}
              </Txt>
            ) : null}
          </View>
        </Pressable>
      </Link>
      <View style={{ paddingHorizontal: Space.lg, paddingTop: Space.md, paddingBottom: Space.lg }}>
        <Footer article={article} category={category} />
      </View>
    </View>
  );
}

/** Two-column grid tile: photo, red section, serif headline. */
export function GridCard({ article, category }: Props) {
  const colors = useColors();
  const title = localized(article, 'title');
  return (
    <View style={{ flex: 1, gap: Space.sm }}>
      <Link href={`/article/${article.id}`} asChild>
        <Pressable accessibilityRole="link" accessibilityLabel={title} style={{ gap: Space.sm }}>
          <Image
            source={article.imageUrl}
            placeholder={{ blurhash }}
            contentFit="cover"
            transition={200}
            style={{ width: '100%', aspectRatio: 3 / 2, backgroundColor: colors.surface }}
          />
          <Kicker article={article} category={category} />
          <Title article={article} variant="title" lines={5} />
        </Pressable>
      </Link>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Txt variant="caption" tone="muted">
          {formatRelative(articleDate(article))}
        </Txt>
        <BookmarkButton article={article} size={20} />
      </View>
    </View>
  );
}

/** Lays out articles two by two. */
export function ArticleGrid({ articles, categoryOf }: { articles: Article[]; categoryOf: (id: number) => Category | undefined }) {
  const colors = useColors();
  const rows: Article[][] = [];
  for (let i = 0; i < articles.length; i += 2) rows.push(articles.slice(i, i + 2));
  return (
    <View style={{ paddingHorizontal: Space.lg }}>
      {rows.map((row, i) => (
        <View
          key={row[0].id}
          style={{
            flexDirection: 'row',
            gap: Space.lg,
            paddingVertical: Space.lg,
            borderTopWidth: i === 0 ? 1 : 0,
            borderBottomWidth: 1,
            borderColor: colors.border,
          }}>
          {row.map((a) => (
            <GridCard key={a.id} article={a} category={categoryOf(a.categoryId)} />
          ))}
          {row.length === 1 ? <View style={{ flex: 1 }} /> : null}
        </View>
      ))}
    </View>
  );
}

/** Wire-style row (Reuters-like): section, headline, time, thumbnail on the right. */
export function RowCard({ article, category }: Props) {
  const colors = useColors();
  const title = localized(article, 'title');
  return (
    <Link href={`/article/${article.id}`} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={title}
        style={{
          flexDirection: 'row',
          gap: Space.md,
          paddingHorizontal: Space.lg,
          paddingVertical: Space.md,
        }}>
        <View style={{ flex: 1, gap: 6 }}>
          <Kicker article={article} category={category} />
          <Title article={article} variant="title" lines={4} />
          <Txt variant="caption" tone="muted">
            {formatRelative(articleDate(article))}
          </Txt>
        </View>
        {article.imageUrl ? (
          <Image
            source={article.imageUrl}
            placeholder={{ blurhash }}
            contentFit="cover"
            transition={200}
            style={{ width: 112, height: 84, borderRadius: Radius.sm, backgroundColor: colors.surface }}
          />
        ) : null}
      </Pressable>
    </Link>
  );
}

export function TileCard({ article, category, width = 240 }: Props & { width?: number }) {
  const colors = useColors();
  const title = localized(article, 'title');
  return (
    <Link href={`/article/${article.id}`} asChild>
      <Pressable accessibilityRole="link" accessibilityLabel={title} style={{ width, gap: Space.sm }}>
        <Image
          source={article.imageUrl}
          placeholder={{ blurhash }}
          contentFit="cover"
          transition={200}
          style={{ width, height: width * 0.62, backgroundColor: colors.surface }}
        />
        <Kicker article={article} category={category} />
        <Title article={article} variant="title" lines={3} />
      </Pressable>
    </Link>
  );
}

export function NumberedCard({ article, index }: { article: Article; index: number }) {
  const colors = useColors();
  return (
    <Link href={`/article/${article.id}`} asChild>
      <Pressable
        accessibilityRole="link"
        style={{ flexDirection: 'row', gap: Space.md, paddingHorizontal: Space.lg, paddingVertical: Space.sm }}>
        <Txt variant="display" style={{ color: colors.accent, width: 28 }}>
          {index + 1}
        </Txt>
        <View style={{ flex: 1, gap: 4 }}>
          <Title article={article} variant="title" lines={3} />
          <Txt variant="caption" tone="muted">
            {formatRelative(articleDate(article))}
          </Txt>
        </View>
      </Pressable>
    </Link>
  );
}
