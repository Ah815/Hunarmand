import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Card from './Card';
import RatingStars from './RatingStars';
import Badge from './Badge';
import Button from './Button';
import { colors, spacing, typography } from '../config/theme';
import { formatPKR } from '../utils/formatters';

export default function QuoteCard({ quote, onAccept, onChat }) {
  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <View style={{ flex: 1 }}>
          <Text style={typography.h3}>{quote.vendor.name}</Text>
          <View style={styles.metaRow}>
            <RatingStars rating={quote.vendor.rating} count={quote.vendor.ratingCount} />
            {quote.vendor.verified ? <Badge label="Verified" tone="success" /> : null}
          </View>
        </View>
        <Text style={styles.price}>{formatPKR(quote.price)}</Text>
      </View>
      <Text style={typography.bodyMuted}>{quote.estimatedDurationHours}h estimated · {quote.vendor.completedJobs} jobs done</Text>
      {quote.message ? <Text style={[typography.body, styles.message]}>"{quote.message}"</Text> : null}
      <View style={styles.actions}>
        <Button title="Chat" variant="outline" onPress={onChat} fullWidth={false} style={styles.chatBtn} />
        <Button title="Select vendor" onPress={onAccept} fullWidth={false} style={styles.acceptBtn} />
      </View>
    </Card>
  );
}
const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: 4 },
  price: { ...typography.h2, color: colors.primaryDark },
  message: { marginTop: spacing.sm, fontStyle: 'italic', color: colors.textMuted },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  chatBtn: { flex: 1 },
  acceptBtn: { flex: 2 },
});
