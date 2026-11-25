import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { useColors } from '@/state/preferences';
import { Space } from '@/theme';
import { Txt } from './text';

export function Loading({ label = 'Chargement…' }: { label?: string }) {
  const colors = useColors();
  return (
    <View style={{ padding: Space.xxl, alignItems: 'center', gap: Space.md }}>
      <ActivityIndicator color={colors.accent} />
      <Txt variant="caption" tone="muted">
        {label}
      </Txt>
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  const colors = useColors();
  return (
    <View style={{ padding: Space.xl, alignItems: 'center', gap: Space.md }}>
      <Ionicons name="cloud-offline-outline" size={32} color={colors.textMuted} />
      <Txt tone="secondary" style={{ textAlign: 'center' }}>
        {message || 'Contenu indisponible pour le moment.'}
      </Txt>
      {onRetry && (
        <Pressable
          onPress={onRetry}
          accessibilityRole="button"
          style={{ paddingHorizontal: Space.lg, paddingVertical: Space.sm, borderRadius: 999, backgroundColor: colors.accent }}>
          <Txt variant="label" tone="inverse">
            Réessayer
          </Txt>
        </Pressable>
      )}
    </View>
  );
}

export function Empty({ icon = 'newspaper-outline', title, text }: { icon?: keyof typeof Ionicons.glyphMap; title: string; text?: string }) {
  const colors = useColors();
  return (
    <View style={{ padding: Space.xxl, alignItems: 'center', gap: Space.sm }}>
      <Ionicons name={icon} size={36} color={colors.textMuted} />
      <Txt variant="title" style={{ textAlign: 'center' }}>
        {title}
      </Txt>
      {text ? (
        <Txt tone="secondary" style={{ textAlign: 'center' }}>
          {text}
        </Txt>
      ) : null}
    </View>
  );
}
