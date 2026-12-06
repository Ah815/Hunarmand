import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Card from './Card';
import StatusBadge from './StatusBadge';
import { spacing, typography } from '../config/theme';
import { formatDate, formatPKR } from '../utils/formatters';

export default function BookingCard({ booking, role, onPress }) {
  const other = role === 'vendor' ? booking.customer : booking.vendor;
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.top}>
        <Text style={typography.h3} numberOfLines={1}>{booking.title}</Text>
        <StatusBadge status={booking.status} />
      </View>
      <Text style={typography.bodyMuted}>{other?.name}</Text>
      <View style={styles.footer}>
        <Text style={typography.caption}>{formatDate(booking.scheduledFor?.date || booking.createdAt)}</Text>
        <Text style={styles.price}>{formatPKR(booking.pricing?.grossAmount || booking.pricing?.serviceAmount)}</Text>
      </View>
    </Card>
  );
}
const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, gap: spacing.sm },
  footer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  price: { fontWeight: '700' },
});
