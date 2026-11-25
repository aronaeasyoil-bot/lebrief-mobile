import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useMemo } from 'react';
import { Linking, Platform, Pressable, ScrollView, Share, View } from 'react-native';

import { absoluteUrl, SITE_URL } from '@/api/config';
import { useArticle } from '@/api/hooks';
import type { Article } from '@/api/types';
import { RowCard } from '@/components/article-card';
import { Divider, SectionHeader } from '@/components/section';
import { ErrorState, Loading } from '@/components/states';
import { Txt } from '@/components/text';
import {
  articleDate,
  categoryName,
  formatDate,
  localized,
  displayTags,
  readingMinutes,
} from '@/lib/article';
import { blocksToPlainText, htmlToBlocks, type Block } from '@/lib/html';
import { detectCountries } from '@/lib/countries';
import { useCatalog } from '@/lib/use-catalog';
import { TEXT_SCALES, useColors, usePreferences } from '@/state/preferences';
import { Fonts, MaxContentWidth, Radius, Space } from '@/theme';

function BlockView({ block, scale, heroUrl }: { block: Block; scale: number; heroUrl?: string }) {
  const colors = useColors();
  const size = 18 * scale;
  const body = { fontFamily: Fonts.serif, fontSize: size, lineHeight: size * 1.6 };
  switch (block.type) {
    case 'image': {
      const src = absoluteUrl(block.src);
      if (!src || src === heroUrl) return null;
      return (
        <View style={{ gap: 6 }}>
          <Image source={src} contentFit="cover" style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: Radius.sm, backgroundColor: colors.surface }} accessibilityLabel={block.caption} />
          {block.caption ? (
            <Txt variant="caption" tone="muted">
              {block.caption}
            </Txt>
          ) : null}
        </View>
      );
    }
    case 'heading':
      return (
        <Txt variant="headline" accessibilityRole="header" style={{ fontSize: 20 * scale, lineHeight: 26 * scale, marginTop: Space.sm }}>
          {block.text}
        </Txt>
      );
    case 'quote':
      return (
        <View style={{ borderLeftWidth: 3, borderLeftColor: colors.accent, paddingLeft: Space.md }}>
          <Txt selectable style={{ ...body, fontStyle: 'italic' }}>
            {block.text}
          </Txt>
        </View>
      );
    case 'list':
      return (
        <View style={{ gap: Space.sm }}>
          {block.items.map((item, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: Space.sm }}>
              <Txt style={{ ...body, color: colors.accent }}>{block.ordered ? `${i + 1}.` : '•'}</Txt>
              <Txt selectable style={{ ...body, flex: 1 }}>
                {item}
              </Txt>
            </View>
          ))}
        </View>
      );
    default:
      return (
        <Txt selectable style={body}>
          {block.text}
        </Txt>
      );
  }
}

function related(article: Article, all: Article[]): Article[] {
  const tags = new Set(displayTags(article.tags).map((t) => t.toLowerCase()));
  const countries = new Set(detectCountries(article).map((c) => c.code));
  return all
    .filter((a) => a.id !== article.id)
    .map((a) => {
      let score = a.categoryId === article.categoryId ? 2 : 0;
      for (const t of displayTags(a.tags)) if (tags.has(t.toLowerCase())) score += 3;
      for (const c of detectCountries(a)) if (countries.has(c.code)) score += 2;
      return { a, score };
    })
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score || (articleDate(y.a)?.getTime() ?? 0) - (articleDate(x.a)?.getTime() ?? 0))
    .slice(0, 4)
    .map((x) => x.a);
}

function HeaderActions({ article }: { article: Article }) {
  const colors = useColors();
  const { isBookmarked, toggleBookmark, textScale, setTextScale } = usePreferences();
  const saved = isBookmarked(article.id);
  const url = `${SITE_URL}/article/${article.id}`;
  const title = localized(article, 'title');

  const share = () =>
    Share.share(Platform.OS === 'ios' ? { url, message: title } : { message: `${title}\n${url}`, title });

  const cycleText = () => {
    const i = TEXT_SCALES.findIndex((s) => s === textScale);
    setTextScale(TEXT_SCALES[(i + 1) % TEXT_SCALES.length]);
  };

  return (
    <View style={{ flexDirection: 'row', gap: 18, alignItems: 'center' }}>
      <Pressable onPress={cycleText} hitSlop={8} accessibilityRole="button" accessibilityLabel="Taille du texte">
        <Ionicons name="text" size={21} color={colors.text} />
      </Pressable>
      <Pressable
        onPress={() => {
          toggleBookmark(article);
          Haptics.selectionAsync().catch(() => undefined);
        }}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={saved ? 'Retirer des favoris' : 'Ajouter aux favoris'}>
        <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={21} color={saved ? colors.accent : colors.text} />
      </Pressable>
      <Pressable onPress={share} hitSlop={8} accessibilityRole="button" accessibilityLabel="Partager">
        <Ionicons name="share-outline" size={22} color={colors.text} />
      </Pressable>
    </View>
  );
}

function ShareBar({ article }: { article: Article }) {
  const colors = useColors();
  const url = `${SITE_URL}/article/${article.id}`;
  const title = localized(article, 'title');
  const text = encodeURIComponent(`${title}\n${url}`);
  const btn = (icon: keyof typeof Ionicons.glyphMap, label: string, onPress: () => void) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, borderWidth: 1, borderColor: colors.border }}>
      <Ionicons name={icon} size={16} color={colors.text} />
      <Txt variant="caption" style={{ fontWeight: '700' }}>
        {label}
      </Txt>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm }}>
      {btn('logo-whatsapp', 'WhatsApp', () => Linking.openURL(`https://wa.me/?text=${text}`))}
      {btn('logo-linkedin', 'LinkedIn', () =>
        Linking.openURL(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`),
      )}
      {btn('share-social-outline', 'Autres', () => Share.share({ message: `${title}\n${url}` }))}
    </View>
  );
}

export default function ArticleScreen() {
  const { id: rawId } = useLocalSearchParams<{ id: string }>();
  const id = Number(rawId);
  const colors = useColors();
  const { textScale, bookmarks } = usePreferences();
  const { articles, categoryOf } = useCatalog();

  // Show the cached list version (or the offline bookmark) instantly, then the fresh one.
  const cached = articles.find((a) => a.id === id) ?? bookmarks[String(id)]?.article;
  const query = useArticle(id);
  const article = query.data ?? cached;

  const relatedList = useMemo(() => (article ? related(article, articles) : []), [article, articles]);

  if (!article) {
    return (
      <>
        <Stack.Screen options={{ title: '' }} />
        {query.isLoading ? <Loading /> : <ErrorState message={query.error ? (query.error as Error).message : 'Article introuvable.'} onRetry={() => query.refetch()} />}
      </>
    );
  }

  const title = localized(article, 'title');
  const excerpt = localized(article, 'excerpt');
  const blocks = htmlToBlocks(localized(article, 'content'));
  const plain = blocksToPlainText(blocks) || excerpt;
  const category = categoryOf(article.categoryId);
  const countries = detectCountries(article);
  const tags = displayTags(article.tags);
  const locked = !!article.lockedContent;
  const stillLoading = query.isLoading && blocks.length === 0;

  return (
    <>
      <Stack.Screen options={{ title: '', headerRight: () => <HeaderActions article={article} /> }} />
      <ScrollView contentContainerStyle={{ paddingBottom: Space.xxl * 2 }}>
        <View style={{ width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' }}>
          <View style={{ paddingHorizontal: Space.lg, paddingTop: Space.md, gap: Space.md }}>
            <Txt variant="kicker" tone="accent">
              {[categoryName(category), ...countries.map((c) => c.name)].filter(Boolean).join(' · ')}
            </Txt>
            <Txt variant="display" style={{ fontSize: 28 * Math.min(textScale, 1.2), lineHeight: 35 * Math.min(textScale, 1.2) }} accessibilityRole="header">
              {title}
            </Txt>
            {excerpt ? (
              <Txt tone="secondary" style={{ fontFamily: Fonts.serif, fontSize: 18 * textScale, lineHeight: 26 * textScale }}>
                {excerpt}
              </Txt>
            ) : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm, alignItems: 'center' }}>
              {article.authorName ? <Txt variant="label">{article.authorName}</Txt> : null}
              <Txt variant="caption" tone="muted">
                {formatDate(articleDate(article))} · {readingMinutes(plain)} min de lecture
              </Txt>
            </View>
          </View>

          {article.imageUrl ? (
            <Image
              source={article.imageUrl}
              contentFit="cover"
              transition={250}
              style={{ width: '100%', aspectRatio: 16 / 10, marginTop: Space.lg, backgroundColor: colors.surface }}
              accessibilityLabel={title}
            />
          ) : null}

          <View style={{ paddingHorizontal: Space.lg, paddingTop: Space.xl, gap: Space.lg }}>
            {stillLoading ? <Loading label="Chargement de l'article…" /> : null}
            {blocks.map((b, i) => (
              <BlockView key={i} block={b} scale={textScale} heroUrl={article.imageUrl} />
            ))}

            {locked || (article.isPremium && !article.premiumAccess?.hasActiveSubscription && !stillLoading && blocks.length === 0) ? (
              <View style={{ padding: Space.lg, borderRadius: Radius.md, borderWidth: 1, borderColor: colors.accent, gap: Space.sm }}>
                <Txt variant="kicker" tone="accent">
                  Contenu premium
                </Txt>
                <Txt tone="secondary">
                  La suite de cet article est réservée aux abonnés LE BRIEF. La connexion à votre abonnement arrivera dans
                  une prochaine version de l'application.
                </Txt>
              </View>
            ) : null}

            {article.hasVideo && article.videoUrl ? (
              <Pressable
                onPress={() => WebBrowser.openBrowserAsync(article.videoUrl!)}
                accessibilityRole="link"
                style={{ flexDirection: 'row', alignItems: 'center', gap: Space.sm, padding: Space.md, borderRadius: Radius.md, backgroundColor: colors.surface }}>
                <Ionicons name="play-circle" size={28} color={colors.accent} />
                <Txt variant="label">Voir la vidéo</Txt>
              </Pressable>
            ) : null}

            {article.sourceName || article.sourceUrl ? (
              <View style={{ padding: Space.md, borderRadius: Radius.md, backgroundColor: colors.surface, gap: 4 }}>
                <Txt variant="kicker" tone="muted">
                  Source
                </Txt>
                {article.sourceUrl ? (
                  <Pressable onPress={() => WebBrowser.openBrowserAsync(article.sourceUrl!)} accessibilityRole="link">
                    <Txt variant="label" tone="accent">
                      {article.sourceName || article.sourceUrl}
                    </Txt>
                  </Pressable>
                ) : (
                  <Txt variant="label">{article.sourceName}</Txt>
                )}
              </View>
            ) : null}

            {tags.length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {tags.map((t) => (
                  <View key={t} style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: colors.surface }}>
                    <Txt variant="caption">#{t}</Txt>
                  </View>
                ))}
              </View>
            )}

            <View style={{ gap: Space.sm }}>
              <Txt variant="kicker">Partager</Txt>
              <ShareBar article={article} />
            </View>
          </View>

          {relatedList.length > 0 && (
            <>
              <SectionHeader title="Articles associés" />
              {relatedList.map((a, i) => (
                <View key={a.id}>
                  {i > 0 && <Divider />}
                  <RowCard article={a} category={categoryOf(a.categoryId)} />
                </View>
              ))}
            </>
          )}
        </View>
      </ScrollView>
    </>
  );
}
