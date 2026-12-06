import React from 'react';
import { View, StyleSheet, RefreshControl, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../config/theme';

export default function ScreenContainer({ children, scroll = true, refreshing, onRefresh, style, padded = true }) {
  const Wrapper = scroll ? ScrollView : View;
  const extra = scroll ? { contentContainerStyle: [padded && styles.padded, style], refreshControl: onRefresh ? <RefreshControl refreshing={Boolean(refreshing)} onRefresh={onRefresh} colors={[colors.primary]} /> : undefined } : { style: [{ flex: 1 }, padded && styles.padded, style] };
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Wrapper {...extra}>{children}</Wrapper>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background }, padded: { padding: spacing.lg } });
