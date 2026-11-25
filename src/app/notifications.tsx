import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Switch, View } from 'react-native';

import { Chip, Divider, SectionHeader } from '@/components/section';
import { Txt } from '@/components/text';
import { REGIONS, COUNTRIES } from '@/lib/countries';
import { enablePush } from '@/lib/push';
import { useCatalog } from '@/lib/use-catalog';
import { usePreferences, type NotificationPrefs } from '@/state/preferences';
import { Radius, Space } from '@/theme';

const TOPICS: { key: keyof NotificationPrefs; label: string; detail: string }[] = [
  { key: 'breaking', label: 'Breaking News', detail: 'Les informations majeures, dès leur publication.' },
  { key: 'dailyEdition', label: 'Édition quotidienne', detail: "Chaque nouvelle édition de LE BRIEF." },
  { key: 'magazine', label: 'Nouveau magazine', detail: 'La sortie de chaque numéro.' },
  { key: 'analyses', label: 'Analyses exclusives', detail: 'Les analyses stratégiques de la rédaction.' },
];

export default function NotificationsScreen() {
  const { notifications, setNotifications, colors } = usePreferences();
  const { categories } = useCatalog();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const toggleAll = async (value: boolean) => {
    if (!value) {
      setNotifications({ enabled: false });
      setMessage(null);
      return;
    }
    setBusy(true);
    const result = await enablePush(notifications).catch((e: Error) => ({ status: 'unsupported' as const, reason: e.message }));
    setBusy(false);
    if (result.status === 'granted') {
      setNotifications({ enabled: true });
      setMessage(
        result.registered
          ? 'Notifications activées.'
          : "Autorisation accordée. L'envoi des alertes sera actif dès la mise en service du serveur de notifications LE BRIEF.",
      );
    } else if (result.status === 'denied') {
      setMessage('Autorisation refusée. Vous pouvez l’activer dans les réglages du téléphone.');
    } else {
      setMessage(result.reason);
    }
  };

  const toggleIn = (key: 'countries' | 'categories', value: string) => {
    const list = notifications[key];
    setNotifications({ [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] });
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: Space.xxl }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: Space.lg, gap: Space.md }}>
        <View style={{ flex: 1 }}>
          <Txt variant="label">Recevoir les notifications</Txt>
          <Txt variant="caption" tone="muted">
            Alertes LE BRIEF sur ce téléphone
          </Txt>
        </View>
        {busy ? (
          <ActivityIndicator color={colors.accent} />
        ) : (
          <Switch value={notifications.enabled} onValueChange={toggleAll} trackColor={{ true: colors.accent }} accessibilityLabel="Recevoir les notifications" />
        )}
      </View>
      {message && (
        <View style={{ marginHorizontal: Space.lg, padding: Space.md, borderRadius: Radius.md, backgroundColor: colors.surface }}>
          <Txt variant="caption" tone="secondary">
            {message}
          </Txt>
        </View>
      )}

      <SectionHeader title="Sujets" />
      {TOPICS.map((t, i) => (
        <View key={t.key}>
          {i > 0 && <Divider />}
          <Pressable
            onPress={() => setNotifications({ [t.key]: !notifications[t.key] })}
            style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: Space.lg, paddingVertical: Space.md, gap: Space.md }}>
            <View style={{ flex: 1 }}>
              <Txt variant="label">{t.label}</Txt>
              <Txt variant="caption" tone="muted">
                {t.detail}
              </Txt>
            </View>
            <Switch
              value={!!notifications[t.key]}
              onValueChange={(v) => setNotifications({ [t.key]: v })}
              trackColor={{ true: colors.accent }}
              accessibilityLabel={t.label}
            />
          </Pressable>
        </View>
      ))}

      <SectionHeader title="Alertes personnalisées : secteurs" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm, paddingHorizontal: Space.lg }}>
        {categories.map((c) => (
          <Chip key={c.slug} label={c.nameFr} active={notifications.categories.includes(c.slug)} onPress={() => toggleIn('categories', c.slug)} />
        ))}
      </View>

      <SectionHeader title="Alertes personnalisées : pays" />
      {REGIONS.map((r) => (
        <View key={r} style={{ paddingHorizontal: Space.lg, paddingBottom: Space.md, gap: Space.sm }}>
          <Txt variant="caption" tone="muted" style={{ fontWeight: '700' }}>
            {r}
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm }}>
            {COUNTRIES.filter((c) => c.region === r).map((c) => (
              <Chip key={c.code} label={c.name} active={notifications.countries.includes(c.code)} onPress={() => toggleIn('countries', c.code)} />
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
