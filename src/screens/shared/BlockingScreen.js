import React from 'react';
import { View, Text, StyleSheet, Linking, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import Button from '../../components/Button';
import { colors, spacing, typography } from '../../config/theme';

// Full-screen, non-dismissable — shown instead of the normal navigator when the backend's public settings
// say the app is in maintenance mode, or this build is older than the required minimum version. Store
// links are placeholders until the app is actually published; update with the real listing URLs then.
const STORE_URL = Platform.select({
  ios: 'https://apps.apple.com/app/id0000000000',
  android: 'https://play.google.com/store/apps/details?id=pk.hunarmand.app',
});

export default function BlockingScreen({ mode, message }) {
  const isUpdate = mode === 'update';
  return (
    <View style={styles.wrap}>
      <Icon name={isUpdate ? 'download' : 'tool'} size={40} color={colors.primary} />
      <Text style={styles.title}>{isUpdate ? 'Update required' : "We'll be right back"}</Text>
      <Text style={styles.message}>{message || (isUpdate ? 'Please update Hunarmand to keep using the app.' : 'Hunarmand is undergoing maintenance. Please try again shortly.')}</Text>
      {isUpdate ? <Button title={Platform.OS === 'ios' ? 'Update on the App Store' : 'Update on Google Play'} onPress={() => Linking.openURL(STORE_URL)} style={styles.btn} /> : null}
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background, paddingHorizontal: spacing.xl, gap: spacing.sm },
  title: { ...typography.h1, textAlign: 'center', marginTop: spacing.sm },
  message: { ...typography.bodyMuted, textAlign: 'center' },
  btn: { marginTop: spacing.lg, paddingHorizontal: spacing.xl },
});
