import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../config/theme';
import { formatPKR } from '../utils/formatters';

export default function PriceBreakdown({ pricing, method }) {
  const rows = [['Service amount', pricing.serviceAmount]];
  if (pricing.platformFee) rows.push(['Platform fee', pricing.platformFee]);
  return (
    <View style={styles.wrap}>
      {rows.map(([label, value]) => (
        <View key={label} style={styles.row}><Text style={typography.bodyMuted}>{label}</Text><Text style={typography.body}>{formatPKR(value)}</Text></View>
      ))}
      <View style={[styles.row, styles.totalRow]}>
        <Text style={typography.h3}>{method === 'COD' ? 'Total to pay in cash' : 'Total'}</Text>
        <Text style={[typography.h3, { color: colors.primaryDark }]}>{formatPKR(pricing.grossAmount)}</Text>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { marginVertical: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.xs },
  totalRow: { borderTopWidth: 1, borderTopColor: colors.border, marginTop: spacing.xs, paddingTop: spacing.sm },
});
