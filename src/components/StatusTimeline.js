import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../config/theme';
import { BOOKING_STATUS_LABEL } from '../config/constants';
import { formatDateTime } from '../utils/formatters';

export default function StatusTimeline({ timeline = [] }) {
  return (
    <View>
      {timeline.map((step, i) => (
        <View key={`${step.status}-${i}`} style={styles.row}>
          <View style={styles.rail}>
            <View style={[styles.dot, i === timeline.length - 1 && styles.dotActive]} />
            {i < timeline.length - 1 ? <View style={styles.line} /> : null}
          </View>
          <View style={styles.content}>
            <Text style={typography.body}>{BOOKING_STATUS_LABEL[step.status] || step.status}</Text>
            <Text style={typography.caption}>{formatDateTime(step.at)}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  rail: { alignItems: 'center', width: 20 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.primary },
  line: { width: 2, flex: 1, backgroundColor: colors.border, marginVertical: 2 },
  content: { flex: 1, paddingBottom: spacing.md, paddingLeft: spacing.sm },
});
