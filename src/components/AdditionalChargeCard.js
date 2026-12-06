import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Card from './Card';
import Badge from './Badge';
import Button from './Button';
import { colors, spacing, typography } from '../config/theme';
import { formatPKR } from '../utils/formatters';

const STATUS_TONE = { REQUESTED: 'accent', APPROVED: 'success', DECLINED: 'danger', COLLECTED: 'neutral' };

// Shared between the customer and vendor apps — same card, different actions depending on role and status.
// role: 'customer' | 'vendor'. Callbacks are only called when relevant; omit the ones you don't need.
export default function AdditionalChargeCard({ charge, role, onApprove, onDecline, onMarkCollected }) {
  const [busy, setBusy] = useState(false);
  const run = async (fn) => { setBusy(true); try { await fn(); } finally { setBusy(false); } };

  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <Text style={typography.h3}>Extra charge: {formatPKR(charge.amount)}</Text>
        <Badge label={charge.status} tone={STATUS_TONE[charge.status]} />
      </View>
      <Text style={typography.bodyMuted}>{charge.reason}</Text>
      {charge.declineReason ? <Text style={[typography.caption, styles.declineNote]}>Declined: {charge.declineReason}</Text> : null}

      {role === 'customer' && charge.status === 'REQUESTED' && (
        <View style={styles.actions}>
          <Button title="Decline" variant="outline" onPress={() => run(() => onDecline(charge))} loading={busy} fullWidth={false} style={{ flex: 1 }} />
          <Button title="Approve" onPress={() => run(() => onApprove(charge))} loading={busy} fullWidth={false} style={{ flex: 1 }} />
        </View>
      )}
      {role === 'customer' && charge.status === 'APPROVED' && (
        <Text style={[typography.caption, styles.hint]}>Pay this in cash when the vendor asks — it'll show as collected here once they record it.</Text>
      )}
      {role === 'vendor' && charge.status === 'REQUESTED' && (
        <Text style={[typography.caption, styles.hint]}>Waiting for the customer to respond.</Text>
      )}
      {role === 'vendor' && charge.status === 'APPROVED' && (
        <Button title="Record cash collected" onPress={() => run(() => onMarkCollected(charge))} loading={busy} style={styles.actions} />
      )}
    </Card>
  );
}
const styles = StyleSheet.create({
  card: { marginBottom: spacing.md, backgroundColor: colors.light },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  declineNote: { marginTop: spacing.xs, color: colors.danger },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  hint: { marginTop: spacing.sm },
});
