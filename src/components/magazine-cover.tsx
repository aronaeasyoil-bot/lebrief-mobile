import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, View } from 'react-native';

import type { Magazine } from '@/api/types';
import { formatDate, toDate } from '@/lib/article';
import { useColors } from '@/state/preferences';
import { Brand, Radius } from '@/theme';
import { Txt } from './text';

export function MagazineCover({ magazine, width = 140 }: { magazine: Magazine; width?: number }) {
  const colors = useColors();
  return (
    <Link href={`/magazine/${magazine.id}`} asChild>
      <Pressable accessibilityRole="link" accessibilityLabel={`Magazine numéro ${magazine.issueNumber}`} style={{ width, gap: 6 }}>
        <View>
          <Image
            source={magazine.coverImageUrl}
            contentFit="cover"
            transition={200}
            style={{
              width,
              height: width * 1.36,
              borderRadius: Radius.sm,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          />
          {magazine.isPremium ? (
            <View
              style={{
                position: 'absolute',
                top: 6,
                left: 6,
                backgroundColor: Brand.red,
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 3,
              }}>
              <Txt variant="kicker" tone="inverse" style={{ fontSize: 9 }}>
                Premium
              </Txt>
            </View>
          ) : null}
        </View>
        <Txt variant="label" numberOfLines={1}>
          N° {magazine.issueNumber}
        </Txt>
        <Txt variant="caption" tone="muted" numberOfLines={1}>
          {formatDate(toDate(magazine.publishedAt))}
        </Txt>
      </Pressable>
    </Link>
  );
}
