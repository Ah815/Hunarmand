import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../config/theme';

const TONES = {
  neutral: { bg: colors.light, text: colors.primaryDark },
  success: { bg: '#DCFCE7', text: colors.success },
  warning: { bg: '#FEF3C7', text: colors.warning },
  danger: { bg: '#FEE2E2', text: colors.danger },
  accent: { bg: '#FEF3C7', text: '#92400E' },
};
export default function Badge({ label, tone = 'neutral' }) {
  const t = TONES[tone] || TONES.neutral;
  return (
    <View style={[styles.wrap, { backgroundColor: t.bg }]}>
      <Text style={[styles.text, { color: t.text }]}>{label}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.pill, alignSelf: 'flex-start' },
  text: { fontSize: 12, fontWeight: '700' },
});
