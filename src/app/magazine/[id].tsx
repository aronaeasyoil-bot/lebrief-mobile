import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { SITE_URL } from '@/api/config';
import { useMagazine } from '@/api/hooks';
import { ErrorState, Loading } from '@/components/states';
import { Txt } from '@/components/text';
import { useColors } from '@/state/preferences';
import { Space } from '@/theme';

/**
 * PDF reading:
 * - iOS: the system PDF renderer in WKWebView (pinch zoom, page scrolling).
 * - Android: WebView has no PDF renderer, so the website's mobile magazine reader
 *   (pdf.js, already in production) is loaded instead.
 * For premium issues without access, the website serves only the preview pages.
 */
export default function MagazineReader() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const { data: magazine, isLoading, error, refetch } = useMagazine(Number(id));
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  if (isLoading) return <Loading />;
  if (error || !magazine) return <ErrorState message={error ? (error as Error).message : 'Magazine introuvable.'} onRetry={refetch} />;

  const pageUrl = `${SITE_URL}/magazine/${magazine.id}`;
  const source = Platform.OS === 'ios' && magazine.pdfUrl ? magazine.pdfUrl : pageUrl;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen
        options={{
          title: `N° ${magazine.issueNumber}`,
          headerRight: () => (
            <Pressable
              onPress={() => WebBrowser.openBrowserAsync(magazine.pdfUrl ?? pageUrl)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Ouvrir ou télécharger le PDF">
              <Ionicons name="download-outline" size={22} color={colors.text} />
            </Pressable>
          ),
        }}
      />
      {magazine.isPremium && (
        <View style={{ paddingHorizontal: Space.lg, paddingVertical: Space.sm, backgroundColor: colors.warningBg }}>
          <Txt variant="caption" style={{ color: colors.warningText }}>
            Numéro premium : aperçu des {magazine.previewPageCount} premières pages. Les abonnés accèdent au numéro complet.
          </Txt>
        </View>
      )}
      {Platform.OS === 'web' ? (
        <View style={{ padding: Space.xl, alignItems: 'center' }}>
          <Pressable onPress={() => WebBrowser.openBrowserAsync(source)} accessibilityRole="link">
            <Txt tone="accent">Ouvrir le magazine</Txt>
          </Pressable>
        </View>
      ) : failed ? (
        <ErrorState message="Impossible d'afficher le magazine." onRetry={() => setFailed(false)} />
      ) : (
        <>
          <WebView
            source={{ uri: source }}
            style={{ flex: 1, backgroundColor: colors.background }}
            onLoadEnd={() => setLoading(false)}
            onError={() => setFailed(true)}
            originWhitelist={['https://*']}
            allowsBackForwardNavigationGestures
            setSupportMultipleWindows={false}
          />
          {loading && (
            <View style={{ position: 'absolute', top: '45%', alignSelf: 'center' }}>
              <ActivityIndicator color={colors.accent} />
            </View>
          )}
        </>
      )}
    </View>
  );
}
