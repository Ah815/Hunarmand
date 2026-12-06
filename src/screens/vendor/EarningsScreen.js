import React, { useCallback } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import { fetchEarnings, selectEarnings } from '../../redux/slices/vendorProfileSlice';
import { colors, spacing, typography } from '../../config/theme';
import { formatPKR, formatDate } from '../../utils/formatters';

export default function EarningsScreen() {
  const dispatch = useDispatch();
  const earnings = useSelector(selectEarnings);
  useFocusEffect(useCallback(() => { dispatch(fetchEarnings()); }, [dispatch]));
  if (!earnings) return null;

  return (
    <ScreenContainer scroll={false}>
      <View style={styles.grid}>
        <Stat label="This month" value={formatPKR(earnings.paidThisMonth)} />
        <Stat label="Total earned" value={formatPKR(earnings.paidTotal)} />
        <Stat label="On hold" value={formatPKR(earnings.onHold)} />
        <Stat label="Awaiting transfer" value={formatPKR(earnings.awaitingTransfer)} />
      </View>
      {earnings.codDues > 0 && (
        <Card style={styles.codCard}>
          <Text style={typography.h3}>Cash job dues</Text>
          <Text style={typography.bodyMuted}>You owe {formatPKR(earnings.codDues)} in commission from cash jobs. Settle this to avoid restrictions on new cash bookings.</Text>
        </Card>
      )}
      <Text style={[typography.h3, styles.sectionTitle]}>Recent payouts</Text>
      <FlatList
        data={earnings.recent} keyExtractor={(p) => p.id}
        renderItem={({ item }) => (
          <Card style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={typography.body}>{formatPKR(item.amount)}</Text>
              <Text style={typography.caption}>{formatDate(item.paidAt || item.createdAt)}</Text>
            </View>
            <Badge label={item.status.replace('_', ' ')} tone={item.status === 'PAID' ? 'success' : 'neutral'} />
          </Card>
        )}
        ListEmptyComponent={<EmptyState title="No payouts yet" subtitle="Completed jobs will show up here once paid." />}
      />
    </ScreenContainer>
  );
}
function Stat({ label, value }) { return <Card style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={typography.caption}>{label}</Text></Card>; }
const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, padding: spacing.lg, paddingBottom: 0 },
  stat: { width: '47%', paddingVertical: spacing.md },
  statValue: { fontSize: 18, fontWeight: '800', color: colors.primaryDark },
  codCard: { margin: spacing.lg, marginBottom: 0, backgroundColor: '#FEF3C7', borderColor: colors.accent },
  sectionTitle: { marginHorizontal: spacing.lg, marginTop: spacing.lg, marginBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', marginHorizontal: spacing.lg, marginBottom: spacing.sm },
});
