import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { colors, spacing } from '../config/theme';

export default function RatingStars({ rating = 0, count, size = 14 }) {
  return (
    <View style={styles.row}>
      <Icon name="star" size={size} color={colors.accent} />
      <Text style={styles.text}>{rating ? rating.toFixed(1) : 'New'}</Text>
      {count != null ? <Text style={styles.count}>({count})</Text> : null}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  text: { fontWeight: '700', color: colors.text, fontSize: 13 },
  count: { color: colors.textMuted, fontSize: 12, marginLeft: spacing.xs },
});
