import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, FlatList } from 'react-native';
import ScreenContainer from '../../components/ScreenContainer';
import Button from '../../components/Button';
import LoadingState from '../../components/LoadingState';
import { useApi } from '../../hooks/useApi';
import * as bookingsApi from '../../api/bookings';
import { colors, spacing, typography, radius } from '../../config/theme';
import { formatPKR } from '../../utils/formatters';

export default function CompletionReviewScreen({ route, navigation }) {
  const { id } = route.params;
  const proofApi = useApi(() => bookingsApi.getProof(id), [id]);
  const bookingApi = useApi(() => bookingsApi.getBooking(id), [id]);
  const [confirming, setConfirming] = useState(false);
  useEffect(() => { proofApi.run(); bookingApi.run(); }, [proofApi.run, bookingApi.run]);

  const booking = bookingApi.data;
  const proof = proofApi.data;
  const isCod = booking?.paymentMethod === 'COD';
  const cashCollected = booking?.cod?.collected;

  const onConfirm = async () => {
    setConfirming(true);
    try {
      if (isCod) await bookingsApi.codConfirm(id);
      else await bookingsApi.bookingAction(id, 'confirm-completion');
      navigation.navigate(isCod ? 'Review' : 'Review', { id });
    } finally { setConfirming(false); }
  };

  if ((proofApi.loading || bookingApi.loading) && (!proof || !booking)) return <LoadingState />;
  if (!proof || !booking) return null;

  return (
    <ScreenContainer>
      <Text style={typography.h2}>Completion photos</Text>
      {proof.description ? <Text style={[typography.body, styles.note]}>"{proof.description}"</Text> : null}
      <PhotoRow label="Before" items={proof.before} />
      <PhotoRow label="After" items={proof.after} />
      <PhotoRow label="Completion" items={proof.completion} />

      {isCod && !cashCollected ? (
        <Text style={[typography.bodyMuted, styles.waiting]}>Once you pay the vendor in cash, they'll record the amount and you can confirm it here.</Text>
      ) : (
        <View style={styles.actions}>
          <Button
            title={isCod ? `Confirm I paid ${formatPKR(booking.cod?.amount)} in cash` : 'Everything looks good'}
            onPress={onConfirm}
            loading={confirming}
          />
          <Button title="Something's wrong — raise a dispute" variant="outline" onPress={() => navigation.navigate('RaiseDispute', { bookingId: id })} />
        </View>
      )}
    </ScreenContainer>
  );
}
function PhotoRow({ label, items }) {
  if (!items?.length) return null;
  return (
    <View style={styles.section}>
      <Text style={typography.h3}>{label}</Text>
      <FlatList data={items} horizontal keyExtractor={(m, i) => String(i)} contentContainerStyle={{ gap: spacing.sm, marginTop: spacing.sm }}
        renderItem={({ item }) => <Image source={{ uri: item.thumbnailUrl || item.url }} style={styles.img} />} />
    </View>
  );
}
const styles = StyleSheet.create({
  note: { fontStyle: 'italic', color: colors.textMuted, marginBottom: spacing.md },
  section: { marginBottom: spacing.lg },
  img: { width: 120, height: 120, borderRadius: radius.md },
  actions: { gap: spacing.sm, marginTop: spacing.lg },
  waiting: { marginTop: spacing.lg, textAlign: 'center' },
});
