import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { Link, type Href } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, TextInput, View } from 'react-native';

import { CONTACT_EMAIL, LINKEDIN_URL, SITE_URL, WHATSAPP_E164 } from '@/api/config';
import { useNewsletterSubscribe } from '@/api/hooks';
import { TAB_BAR_SPACE, TopBar } from '@/components/screen';
import { Divider, SectionHeader } from '@/components/section';
import { Txt } from '@/components/text';
import { Wordmark } from '@/components/wordmark';
import { useColors, usePreferences } from '@/state/preferences';
import { Radius, Space } from '@/theme';

type IconName = keyof typeof Ionicons.glyphMap;

function Item({ icon, label, detail, href, onPress }: { icon: IconName; label: string; detail?: string; href?: Href; onPress?: () => void }) {
  const colors = useColors();
  const content = (
    <Pressable
      onPress={onPress}
      accessibilityRole={href ? 'link' : 'button'}
      style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md, paddingHorizontal: Space.lg, paddingVertical: 14 }}>
      <Ionicons name={icon} size={20} color={colors.text} />
      <Txt variant="label" style={{ flex: 1, fontWeight: '500' }}>
        {label}
      </Txt>
      {detail ? (
        <Txt variant="caption" tone="muted">
          {detail}
        </Txt>
      ) : null}
      <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
    </Pressable>
  );
  return href ? (
    <Link href={href} asChild>
      {content}
    </Link>
  ) : (
    content
  );
}

function Newsletter() {
  const colors = useColors();
  const [email, setEmail] = useState('');
  const subscribe = useNewsletterSubscribe();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  return (
    <View style={{ marginHorizontal: Space.lg, padding: Space.lg, borderRadius: Radius.md, backgroundColor: colors.surface, gap: Space.sm }}>
      <Txt variant="title">Newsletter LE BRIEF</Txt>
      <Txt variant="caption" tone="secondary">
        L'essentiel de l'énergie africaine dans votre boîte mail.
      </Txt>
      {subscribe.isSuccess ? (
        <Txt variant="label" style={{ color: colors.up }}>
          Inscription confirmée. Merci !
        </Txt>
      ) : (
        <View style={{ flexDirection: 'row', gap: Space.sm }}>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="votre@email.com"
            placeholderTextColor={colors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            accessibilityLabel="Adresse e-mail"
            style={{ flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: Radius.sm, paddingHorizontal: 12, paddingVertical: 10, color: colors.text, backgroundColor: colors.background }}
          />
          <Pressable
            disabled={!valid || subscribe.isPending}
            onPress={() => subscribe.mutate({ email: email.trim(), language: 'fr' })}
            accessibilityRole="button"
            style={{ justifyContent: 'center', paddingHorizontal: 16, borderRadius: Radius.sm, backgroundColor: colors.accent, opacity: valid ? 1 : 0.5 }}>
            {subscribe.isPending ? <ActivityIndicator color="#fff" /> : <Txt variant="label" tone="inverse">S'inscrire</Txt>}
          </Pressable>
        </View>
      )}
      {subscribe.isError ? (
        <Txt variant="caption" style={{ color: colors.down }}>
          {(subscribe.error as Error).message}
        </Txt>
      ) : null}
    </View>
  );
}

export default function Account() {
  const colors = useColors();
  const { bookmarks, notifications } = usePreferences();
  const count = Object.keys(bookmarks).length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <TopBar title="Mon compte" />
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}>
        <View style={{ margin: Space.lg, padding: Space.lg, borderRadius: Radius.md, borderWidth: 1, borderColor: colors.border, gap: Space.sm }}>
          <Wordmark size={20} />
          <Txt variant="label">Compte lecteur</Txt>
          <Txt variant="caption" tone="secondary">
            La connexion à votre compte et à votre abonnement LE BRIEF arrivera dans une prochaine version de
            l'application. Vos favoris et préférences sont déjà enregistrés sur cet appareil.
          </Txt>
        </View>

        <SectionHeader title="Ma lecture" />
        <Item icon="bookmark-outline" label="Favoris" detail={count ? String(count) : undefined} href="/bookmarks" />
        <Divider />
        <Item icon="book-outline" label="LE BRIEF Magazine" href="/magazine" />
        <Divider />
        <Item icon="search-outline" label="Recherche" href="/search" />

        <SectionHeader title="Préférences" />
        <Item icon="notifications-outline" label="Notifications" detail={notifications.enabled ? 'Activées' : 'Désactivées'} href="/notifications" />
        <Divider />
        <Item icon="settings-outline" label="Affichage et lecture" href="/settings" />

        <SectionHeader title="Newsletter" />
        <Newsletter />

        <SectionHeader title="LE BRIEF" />
        <Item icon="globe-outline" label="Site lebrief.energy" onPress={() => WebBrowser.openBrowserAsync(SITE_URL)} />
        <Divider />
        <Item icon="logo-whatsapp" label="Contacter la rédaction" onPress={() => Linking.openURL(`https://wa.me/${WHATSAPP_E164}`)} />
        <Divider />
        <Item icon="mail-outline" label={CONTACT_EMAIL} onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)} />
        <Divider />
        <Item icon="logo-linkedin" label="LinkedIn" onPress={() => Linking.openURL(LINKEDIN_URL)} />
        <Divider />
        <Item icon="information-circle-outline" label="À propos" onPress={() => WebBrowser.openBrowserAsync(`${SITE_URL}/about`)} />
        <Divider />
        <Item icon="shield-checkmark-outline" label="Confidentialité" onPress={() => WebBrowser.openBrowserAsync(`${SITE_URL}/privacy`)} />
        <Divider />
        <Item icon="document-text-outline" label="Mentions légales" onPress={() => WebBrowser.openBrowserAsync(`${SITE_URL}/legal`)} />

        <Txt variant="caption" tone="muted" style={{ textAlign: 'center', marginTop: Space.xl }}>
          LE BRIEF · version {Constants.expoConfig?.version ?? '1.0.0'}
        </Txt>
      </ScrollView>
    </View>
  );
}
