import { Link, Stack } from 'expo-router';
import { View } from 'react-native';

import { Empty } from '@/components/states';
import { Txt } from '@/components/text';

export default function NotFound() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Stack.Screen options={{ title: 'Page introuvable' }} />
      <Empty icon="compass-outline" title="Cette page n'existe pas" />
      <Link href="/">
        <Txt tone="accent">Retour à l'accueil</Txt>
      </Link>
    </View>
  );
}
