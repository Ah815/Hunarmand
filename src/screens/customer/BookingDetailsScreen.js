import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, Image, FlatList } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import StatusBadge from '../../components/StatusBadge';
import StatusTimeline from '../../components/StatusTimeline';
import PriceBreakdown from '../../components/PriceBreakdown';
import Button from '../../components/Button';
import Card from '../../components/Card';
import LoadingState from '../../components/LoadingState';
import ConfirmDialog from '../../components/ConfirmDialog';
import AdditionalChargeCard from '../../components/AdditionalChargeCard';
import { useApi } from '../../hooks/useApi';
import * as bookingsApi from '../../api/bookings';
import * as chatApi from '../../api/chat';
import { colors, spacing, typography, radius } from '../../config/theme';
import { formatDate, formatPKR } from '../../utils/formatters';

export default function BookingDetailsScreen({ route, navigation }) {
  const { id } = route.params;
  const { data: booking, loading, run } = useApi(() => bookingsApi.getBooking(id), [id]);
  const charges = useApi(() => bookingsApi.listAdditionalCharges(id), [id]);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [declineTarget, setDeclineTarget] = useState(null);
  const [confirmingCash, setConfirmingCash] = useState(false);
  useFocusEffect(useCallback(() => { run(); charges.run(); }, [run, charges.run]));

  if (loading && !booking) return <LoadingState />;
  if (!booking) return null;

  const onChat = async () => {
    const conv = await chatApi.openConversation({ jobId: booking.jobId, vendorId: booking.vendor.id });
    navigation.navigate('ChatRoom', { conversationId: conv.id, otherName: booking.vendor.name });
  };
  const onConfirmCash = async () => {
    setConfirmingCash(true);
    try { await bookingsApi.codConfirm(id); run(); }
    finally { setConfirmingCash(false); }
  };

  const isCod = booking.paymentMethod === 'COD';
  const isProofSubmitted = booking.status === 'PROOF_SUBMITTED';

  return (
    <ScreenContainer refreshing={loading} onRefresh={run}>
      <View style={styles.top}>
        <Text style={typography.h1}>{booking.title}</Text>
        <StatusBadge status={booking.status} />
      </View>

      {['VENDOR_ON_THE_WAY', 'VENDOR_ARRIVED'].includes(booking.status) && (
        <Button title="Track vendor live" onPress={() => navigation.navigate('Tracking', { id })} style={styles.trackBtn} />
      )}

      {isProofSubmitted && !isCod && (
        <Card style={styles.reviewPrompt}>
          <Text style={typography.h3}>The vendor says the work is done</Text>
          <Text style={typography.bodyMuted}>Please check and confirm, or raise an issue.</Text>
          <Button title="Review completion" onPress={() => navigation.navigate('CompletionReview', { id })} style={{ marginTop: spacing.sm }} />
        </Card>
      )}
      {isProofSubmitted && isCod && !booking.cod?.collected && (
        <Card style={styles.reviewPrompt}>
          <Text style={typography.h3}>Work marked as done</Text>
          <Text style={typography.bodyMuted}>Once you pay the vendor in cash, they'll record the amount here and you can confirm it.</Text>
          <Button title="View completion photos" variant="outline" onPress={() => navigation.navigate('CompletionReview', { id })} style={{ marginTop: spacing.sm }} />
        </Card>
      )}
      {isProofSubmitted && isCod && booking.cod?.collected && (
        <Card style={styles.reviewPrompt}>
          <Text style={typography.h3}>Confirm your cash payment</Text>
          <Text style={typography.bodyMuted}>The vendor recorded {formatPKR(booking.cod.amount)} collected. Confirm this is correct to close the job.</Text>
          <View style={styles.cashActions}>
            <Button title="View photos" variant="outline" onPress={() => navigation.navigate('CompletionReview', { id })} fullWidth={false} style={{ flex: 1 }} />
            <Button title="Confirm paid" onPress={onConfirmCash} loading={confirmingCash} fullWidth={false} style={{ flex: 1 }} />
          </View>
        </Card>
      )}
      {booking.status === 'COMPLETED' && !booking.reviewed && (
        <Button title="Rate your vendor" variant="outline" onPress={() => navigation.navigate('Review', { id })} style={styles.trackBtn} />
      )}

      <Card style={styles.vendorCard} onPress={() => navigation.navigate('VendorProfile', { id: booking.vendor.id })}>
        <Text style={typography.h3}>{booking.vendor?.name}</Text>
        <Text style={typography.bodyMuted}>{formatDate(booking.scheduledFor?.date)}</Text>
      </Card>

      {booking.media?.length > 0 && (
        <FlatList data={booking.media} horizontal keyExtractor={(m, i) => String(i)} contentContainerStyle={{ gap: spacing.sm, marginBottom: spacing.md }}
          renderItem={({ item }) => <Image source={{ uri: item.thumbnailUrl || item.url }} style={styles.mediaImg} />} />
      )}

      <PriceBreakdown pricing={booking.pricing} method={booking.paymentMethod} />

      {charges.data?.length > 0 && (
        <>
          <Text style={[typography.h3, styles.sectionTitle]}>Extra charges</Text>
          {charges.data.map((c) => (
            <AdditionalChargeCard
              key={c.id} charge={c} role="customer"
              onApprove={async () => { await bookingsApi.respondToAdditionalCharge(c.id, { approve: true }); charges.run(); }}
              onDecline={async () => setDeclineTarget(c)}
            />
          ))}
        </>
      )}

      <Text style={[typography.h3, styles.sectionTitle]}>Status</Text>
      <StatusTimeline timeline={booking.timeline} />

      <View style={styles.actionsRow}>
        <Button title="Chat with vendor" variant="outline" onPress={onChat} fullWidth={false} style={{ flex: 1 }} />
        {booking.availableActions?.includes('cancel') && <Button title="Cancel" variant="danger" onPress={() => setCancelOpen(true)} fullWidth={false} style={{ flex: 1 }} />}
      </View>
      {['WORK_COMPLETED', 'PROOF_SUBMITTED', 'ADMIN_REVIEW'].includes(booking.status) && (
        <Button title="Raise a dispute" variant="ghost" onPress={() => navigation.navigate('RaiseDispute', { bookingId: id })} />
      )}

      <ConfirmDialog
        visible={cancelOpen} title="Cancel this booking?" requireReason danger confirmLabel="Cancel booking"
        message="Let the vendor know why you're cancelling."
        onCancel={() => setCancelOpen(false)}
        onConfirm={async (reason) => { await bookingsApi.bookingAction(id, 'cancel', { reason }); setCancelOpen(false); run(); }}
      />
      <ConfirmDialog
        visible={Boolean(declineTarget)} title="Decline this charge?" requireReason danger confirmLabel="Decline"
        message="Let the vendor know why."
        onCancel={() => setDeclineTarget(null)}
        onConfirm={async (reason) => { await bookingsApi.respondToAdditionalCharge(declineTarget.id, { approve: false, declineReason: reason }); setDeclineTarget(null); charges.run(); }}
      />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.md },
  trackBtn: { marginBottom: spacing.md },
  reviewPrompt: { backgroundColor: colors.light, marginBottom: spacing.md },
  cashActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  vendorCard: { marginBottom: spacing.md },
  mediaImg: { width: 90, height: 90, borderRadius: radius.md },
  sectionTitle: { marginTop: spacing.lg, marginBottom: spacing.sm },
  actionsRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
});
