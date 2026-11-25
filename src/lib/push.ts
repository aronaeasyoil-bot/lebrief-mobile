import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { API_BASE_URL } from '@/api/config';
import type { NotificationPrefs } from '@/state/preferences';

/**
 * Push notifications use Expo Push (APNs on iOS and FCM on Android behind it).
 *
 * The website does not yet have an endpoint to store device tokens. Until the
 * backend endpoint below exists and EXPO_PUBLIC_PUSH_REGISTRATION is set to
 * "on", the app requests permission and obtains a token, but does not send it.
 */
const REGISTRATION_ENABLED = process.env.EXPO_PUBLIC_PUSH_REGISTRATION === 'on';
const REGISTRATION_URL = `${API_BASE_URL}/api/mobile/push-tokens`;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export type PushResult =
  | { status: 'granted'; token: string; registered: boolean }
  | { status: 'denied' }
  | { status: 'unsupported'; reason: string };

function projectId(): string | undefined {
  return (
    (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId ??
    Constants.easConfig?.projectId
  );
}

export async function enablePush(prefs: NotificationPrefs): Promise<PushResult> {
  if (Platform.OS === 'web') return { status: 'unsupported', reason: 'Non disponible sur le web.' };
  if (!Device.isDevice) return { status: 'unsupported', reason: 'Les notifications exigent un appareil réel.' };

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('breaking', {
      name: 'Breaking News',
      importance: AndroidImportance.HIGH,
      lightColor: '#D7141A',
    });
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Actualités LE BRIEF',
      importance: AndroidImportance.DEFAULT,
    });
  }

  const current = await Notifications.getPermissionsAsync();
  let granted = current.granted;
  if (!granted && current.canAskAgain) {
    granted = (await Notifications.requestPermissionsAsync()).granted;
  }
  if (!granted) return { status: 'denied' };

  const id = projectId();
  if (!id) {
    return { status: 'unsupported', reason: "Projet EAS non configuré : lancez « eas init » pour activer l'envoi." };
  }
  const token = (await Notifications.getExpoPushTokenAsync({ projectId: id })).data;
  const registered = await registerToken(token, prefs);
  return { status: 'granted', token, registered };
}

export async function registerToken(token: string, prefs: NotificationPrefs): Promise<boolean> {
  if (!REGISTRATION_ENABLED) return false;
  try {
    const res = await fetch(REGISTRATION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token,
        platform: Platform.OS,
        topics: {
          breaking: prefs.breaking,
          dailyEdition: prefs.dailyEdition,
          magazine: prefs.magazine,
          analyses: prefs.analyses,
        },
        countries: prefs.countries,
        categories: prefs.categories,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Maps a tapped notification to an in-app route (data.url or data.articleId). */
export function routeFromNotification(data: Record<string, unknown> | undefined): string | null {
  if (!data) return null;
  if (typeof data.url === 'string' && data.url.startsWith('/')) return data.url;
  if (data.articleId != null) return `/article/${data.articleId}`;
  if (data.magazineId != null) return `/magazine/${data.magazineId}`;
  if (typeof data.edition === 'string') return `/edition/${data.edition}`;
  return null;
}
