import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Card from './Card';
import Badge from './Badge';
import { spacing, typography, colors } from '../config/theme';
import { formatDate, formatDistance, formatPKR } from '../utils/formatters';

export default function JobCard({ job, onPress }) {
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.top}>
        <Text style={typography.h3} numberOfLines={1}>{job.title}</Text>
        <Badge label={`${job.quotesCount || 0} quote${job.quotesCount === 1 ? '' : 's'}`} />
      </View>
      <Text style={typography.bodyMuted} numberOfLines={2}>{job.description}</Text>
      <View style={styles.metaRow}>
        <Text style={typography.caption}>{formatDate(job.preferredDate)}</Text>
        {job.distanceKm != null ? <><Text style={styles.dot}>·</Text><Text style={typography.caption}>{formatDistance(job.distanceKm)}</Text></> : null}
        {job.budget ? <><Text style={styles.dot}>·</Text><Text style={typography.caption}>Budget {formatPKR(job.budget)}</Text></> : null}
      </View>
    </Card>
  );
}
const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  dot: { color: colors.textMuted, marginHorizontal: 4 },
});
