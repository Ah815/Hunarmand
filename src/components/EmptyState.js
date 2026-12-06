import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { spacing, typography } from '../config/theme';
import Button from './Button';

export default function EmptyState({ title, subtitle, actionLabel, onAction }) {
  return (
    <View style={styles.wrap}>
      <Text style={typography.h3}>{title}</Text>
      {subtitle ? <Text style={[typography.bodyMuted, styles.subtitle]}>{subtitle}</Text> : null}
      {actionLabel ? <Button title={actionLabel} onPress={onAction} fullWidth={false} style={styles.btn} /> : null}
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: spacing.xxl, paddingHorizontal: spacing.lg },
  subtitle: { textAlign: 'center', marginTop: spacing.xs },
  btn: { marginTop: spacing.lg, paddingHorizontal: spacing.xl },
});
