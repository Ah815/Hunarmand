import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import ScreenContainer from '../../components/ScreenContainer';
import Button from '../../components/Button';
import PriceBreakdown from '../../components/PriceBreakdown';
import LoadingState from '../../components/LoadingState';
import { useApi } from '../../hooks/useApi';
import * as bookingsApi from '../../api/bookings';
import { colors, spacing, typography } from '../../config/theme';
import { formatDate } from '../../utils/formatters';

export default function BookingSummaryScreen({ route, navigation }) {
  const { bookingId } = route.params;
  const { data: booking, loading, run } = useApi(() => bookingsApi.getBooking(bookingId), [bookingId]);
  useEffect(() => { run(); }, [run]);

  if (loading && !booking) return <LoadingState />;
  if (!booking) return null;

  return (
    <ScreenContainer>
      <Text style={typography.h1}>{booking.title}</Text>
      <View style={styles.row}><Text style={typography.bodyMuted}>Vendor</Text><Text style={typography.body}>{booking.vendor?.name}</Text></View>
      <View style={styles.row}><Text style={typography.bodyMuted}>Date</Text><Text style={typography.body}>{formatDate(booking.scheduledFor?.date)}</Text></View>
      {booking.location ? <View style={styles.row}><Text style={typography.bodyMuted}>Location</Text><Text style={[typography.body, { flex: 1, textAlign: 'right' }]}>{booking.location.address}</Text></View> : null}
      <View style={styles.divider} />
      <PriceBreakdown pricing={booking.pricing} />
      <Text style={[typography.caption, styles.note]}>Your payment is held securely and released to the vendor only after you confirm the work is complete.</Text>
      <Button title="Choose payment method" onPress={() => navigation.navigate('PaymentMethod', { bookingId })} style={styles.submit} />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  note: { marginTop: spacing.md, marginBottom: spacing.lg },
  submit: {},
});
