import { Text, View } from 'react-native';

import { useColors } from '@/state/preferences';
import { Brand } from '@/theme';

/**
 * Text rendering of the official LE BRIEF wordmark ("LE" in black, "BRIEF" in red).
 * Replace with the official vector file (assets/brand/logo.svg) once supplied.
 */
export function Wordmark({ size = 22, inverse = false }: { size?: number; inverse?: boolean }) {
  const colors = useColors();
  return (
    <View accessible accessibilityRole="header" accessibilityLabel="LE BRIEF" style={{ flexDirection: 'row' }}>
      <Text
        style={{
          fontSize: size,
          fontWeight: '900',
          letterSpacing: -0.5,
          color: inverse ? '#FFFFFF' : colors.text,
        }}>
        LE{' '}
      </Text>
      <Text style={{ fontSize: size, fontWeight: '900', letterSpacing: -0.5, color: Brand.red }}>BRIEF</Text>
    </View>
  );
}
