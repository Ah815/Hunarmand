import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, typography } from '../../config/theme';

export default function SplashScreen() {
  return (
    <View style={styles.wrap}>
      <Text style={styles.logo}>Hunarmand</Text>
      <Text style={typography.bodyMuted}>Trusted help, at your doorstep</Text>
      <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background, gap: 8 },
  logo: { fontSize: 32, fontWeight: '800', color: colors.primaryDark },
});
