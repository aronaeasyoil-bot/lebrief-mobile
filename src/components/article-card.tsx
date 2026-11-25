import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, View } from 'react-native';

import type { Article, Category } from '@/api/types';
import { articleDate, categoryName, formatRelative, localized } from '@/lib/article';
import { primaryCountry } from '@/lib/countries';
import { useColors } from '@/state/preferences';
import { Brand, Radius, Space } from '@/theme';
import { Txt } from './text';

interface Props {
  article: Article;
  category?: Category;
}

function Meta({ article, category }: Props) {
  const country = primaryCountry(article);
  const bits = [categoryName(category), country?.name].filter(Boolean);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
      {article.isPremium ? (
        <View style={{ backgroundColor: Brand.black, paddingHorizontal: 5, paddingVertical: 1, borderRadius: 2 }}>
          <Txt variant="kicker" style={{ color: Brand.red, fontSize: 9 }}>
            Premium
          </Txt>
        </View>
      ) : null}
      {bits.length > 0 && (
        <Txt variant="kicker" tone="accent">
          {bits.join(' · ')}
        </Txt>
      )}
    </View>
  );
}

function Time({ article }: { article: Article }) {
  return (
    <Txt variant="caption" tone="muted">
      {formatRelative(articleDate(article))}
    </Txt>
  );
}

const blurhash = 'L03IYJj[00fQ00fQ~qfQ00fQ_3fQ';

export function HeroCard({ article, category }: Props) {
  const colors = useColors();
  const title = localized(article, 'title');
  return (
    <Link href={`/article/${article.id}`} asChild>
      <Pressable accessibilityRole="link" accessibilityLabel={title} style={{ paddingHorizontal: Space.lg }}>
        {article.imageUrl ? (
          <Image
            source={article.imageUrl}
            placeholder={{ blurhash }}
            contentFit="cover"
            transition={250}
            style={{ width: '100%', aspectRatio: 16 / 10, borderRadius: Radius.md, backgroundColor: colors.surface }}
            accessibilityIgnoresInvertColors
          />
        ) : null}
        <View style={{ paddingTop: Space.md, gap: Space.sm }}>
          <Meta article={article} category={category} />
          <Txt variant="display">{title}</Txt>
          {localized(article, 'excerpt') ? (
            <Txt tone="secondary" numberOfLines={3}>
              {localized(article, 'excerpt')}
            </Txt>
          ) : null}
          <Time article={article} />
        </View>
      </Pressable>
    </Link>
  );
}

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
          <Meta article={article} category={category} />
          <Txt variant="title" numberOfLines={3}>
            {title}
          </Txt>
          <Time article={article} />
        </View>
        {article.imageUrl ? (
          <Image
            source={article.imageUrl}
            placeholder={{ blurhash }}
            contentFit="cover"
            transition={200}
            style={{ width: 96, height: 72, borderRadius: Radius.sm, backgroundColor: colors.surface }}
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
          style={{ width, height: width * 0.6, borderRadius: Radius.sm, backgroundColor: colors.surface }}
        />
        <Meta article={article} category={category} />
        <Txt variant="title" numberOfLines={3}>
          {title}
        </Txt>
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
          <Txt variant="title" numberOfLines={3}>
            {localized(article, 'title')}
          </Txt>
          <Time article={article} />
        </View>
      </Pressable>
    </Link>
  );
}
