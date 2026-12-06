import React, { useCallback } from 'react';
import { FlatList } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import Card from '../../components/Card';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { View, Text, StyleSheet } from 'react-native';
import { fetchBookings, selectBookings } from '../../redux/slices/bookingSlice';
import { spacing, typography, colors } from '../../config/theme';
import { formatPKR, formatDate } from '../../utils/formatters';

// Reuses the booking list (server-scoped to the signed-in customer) as a payment history: each booking is
// one transaction, with the same price breakdown the customer paid or owes.
export default function PaymentHistoryScreen({ navigation }) {
  const dispatch = useDispatch();
  const bookings = useSelector(selectBookings);
  useFocusEffect(useCallback(() => { dispatch(fetchBookings({ limit: 50 })); }, [dispatch]));

  return (
    <ScreenContainer scroll={false}>
      <FlatList
        data={bookings} keyExtractor={(b) => b.id}
        renderItem={({ item }) => (
          <Card style={styles.row} onPress={() => navigation.navigate('BookingDetails', { id: item.id })}>
            <View style={{ flex: 1 }}>
              <Text style={typography.h3} numberOfLines={1}>{item.title}</Text>
              <Text style={typography.caption}>{item.paymentMethod === 'COD' ? 'Cash on delivery' : item.paymentMethod} · {formatDate(item.createdAt)}</Text>
            </View>
            <View style={styles.right}>
              <Text style={styles.amount}>{formatPKR(item.pricing?.grossAmount)}</Text>
              <StatusBadge status={item.payment?.status || item.status} />
            </View>
          </Card>
        )}
        ListEmptyComponent={<EmptyState title="No payments yet" subtitle="Your bookings and payments will appear here." />}
      />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  right: { alignItems: 'flex-end', gap: 4 },
  amount: { fontWeight: '700', color: colors.primaryDark },
});
