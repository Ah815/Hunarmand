import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import { request, check, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { useFocusEffect } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import StatusBadge from '../../components/StatusBadge';
import StatusTimeline from '../../components/StatusTimeline';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import LoadingState from '../../components/LoadingState';
import AdditionalChargeCard from '../../components/AdditionalChargeCard';
import { useApi } from '../../hooks/useApi';
import * as bookingsApi from '../../api/bookings';
import * as chatApi from '../../api/chat';
import { ACTION_LABEL } from '../../config/constants';
import { colors, spacing, typography } from '../../config/theme';
import { formatPKR } from '../../utils/formatters';

// Only the state machine's `availableActions` are ever shown, so a vendor can never skip a step.
const NEXT_ACTION = { CONFIRMED: 'start-trip', VENDOR_ON_THE_WAY: 'arrive', VENDOR_ARRIVED: 'start-work', WORK_IN_PROGRESS: 'complete-work' };
const CHARGE_ELIGIBLE = ['CONFIRMED', 'VENDOR_ON_THE_WAY', 'VENDOR_ARRIVED', 'WORK_IN_PROGRESS', 'WORK_COMPLETED'];

export default function ActiveJobScreen({ route, navigation }) {
  const { id } = route.params;
  const { data: booking, loading, run } = useApi(() => bookingsApi.getBooking(id), [id]);
  const charges = useApi(() => bookingsApi.listAdditionalCharges(id), [id]);
  const watchId = useRef(null);
  const [cashAmount, setCashAmount] = useState('');
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState(null);
  const [requestingCharge, setRequestingCharge] = useState(false);
  const [chargeAmount, setChargeAmount] = useState('');
  const [chargeReason, setChargeReason] = useState('');
  const [chargeError, setChargeError] = useState(null);
  const [chargeSubmitting, setChargeSubmitting] = useState(false);

  const reload = useCallback(() => { run(); charges.run(); }, [run, charges.run]);
  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  useEffect(() => {
    if (booking?.status !== 'VENDOR_ON_THE_WAY') { if (watchId.current != null) Geolocation.clearWatch(watchId.current); return undefined; }
    (async () => {
      const perm = Platform.OS === 'ios' ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
      if ((await check(perm)) !== RESULTS.GRANTED) await request(perm);
      watchId.current = Geolocation.watchPosition(
        (pos) => bookingsApi.sendLocationPing(id, { lat: pos.coords.latitude, lng: pos.coords.longitude, heading: pos.coords.heading, speedKmh: (pos.coords.speed || 0) * 3.6, accuracyMeters: pos.coords.accuracy }).catch(() => {}),
        () => {}, { enableHighAccuracy: true, distanceFilter: 20, interval: 5000 },
      );
    })();
    return () => { if (watchId.current != null) Geolocation.clearWatch(watchId.current); };
  }, [booking?.status, id]);

  const runAction = async (action) => {
    if (action === 'submit-proof') { navigation.navigate('CompletionProof', { id }); return; }
    await bookingsApi.bookingAction(id, action);
    run();
  };
  const onChat = async () => { const conv = await chatApi.openConversation({ jobId: booking.jobId, vendorId: booking.vendor.id }); navigation.navigate('ChatRoom', { conversationId: conv.id, otherName: booking.customer.name }); };

  const recordCash = async () => {
    const amount = Number(cashAmount);
    if (!amount || amount < 1) { setError('Enter the amount you collected.'); return; }
    setRecording(true); setError(null);
    try { await bookingsApi.codCollect(id, amount); run(); }
    catch (e) { setError(e.message); }
    finally { setRecording(false); }
  };

  const submitCharge = async () => {
    const amount = Number(chargeAmount);
    if (!amount || amount < 1 || chargeReason.trim().length < 5) { setChargeError('Enter an amount and explain why extra work is needed.'); return; }
    setChargeSubmitting(true); setChargeError(null);
    try { await bookingsApi.requestAdditionalCharge(id, { amount, reason: chargeReason }); setChargeAmount(''); setChargeReason(''); setRequestingCharge(false); charges.run(); }
    catch (e) { setChargeError(e.message); }
    finally { setChargeSubmitting(false); }
  };

  if (loading && !booking) return <LoadingState />;
  if (!booking) return null;
  const nextAction = NEXT_ACTION[booking.status];
  const showProofButton = booking.status === 'WORK_COMPLETED';
  const isCod = booking.paymentMethod === 'COD';
  const awaitingCashRecord = booking.status === 'PROOF_SUBMITTED' && isCod && !booking.cod?.collected;
  const awaitingCashConfirm = booking.status === 'PROOF_SUBMITTED' && isCod && booking.cod?.collected;
  const awaitingOnlineConfirm = booking.status === 'PROOF_SUBMITTED' && !isCod;
  const hasPendingCharge = charges.data?.some((c) => c.status === 'REQUESTED');
  const canRequestCharge = CHARGE_ELIGIBLE.includes(booking.status) && !hasPendingCharge;

  return (
    <ScreenContainer>
      <View style={styles.top}><Text style={typography.h1}>{booking.title}</Text><StatusBadge status={booking.status} /></View>
      <Card style={styles.customerCard}>
        <Text style={typography.h3}>{booking.customer?.name}</Text>
        {booking.location ? <Text style={typography.bodyMuted}>{booking.location.address}</Text> : <Text style={typography.bodyMuted}>Exact address unlocks once confirmed</Text>}
        <Text style={styles.price}>{isCod ? `Collect ${formatPKR(booking.pricing.cashToCollect)} in cash` : `You'll receive ${formatPKR(booking.pricing.vendorAmount)}`}</Text>
      </Card>
      <View style={styles.actionsRow}>
        <Button title="Chat with customer" variant="outline" onPress={onChat} fullWidth={false} style={{ flex: 1 }} />
        {booking.location ? <Button title="Navigate" variant="outline" onPress={() => {}} fullWidth={false} style={{ flex: 1 }} /> : null}
      </View>
      {nextAction ? <Button title={ACTION_LABEL[nextAction]} onPress={() => runAction(nextAction)} style={styles.primaryBtn} /> : null}
      {showProofButton ? <Button title="Upload completion proof" onPress={() => runAction('submit-proof')} style={styles.primaryBtn} /> : null}

      {awaitingCashRecord && (
        <Card style={styles.waitCard}>
          <Text style={typography.h3}>Record the cash you collected</Text>
          <Text style={[typography.bodyMuted, { marginBottom: spacing.sm }]}>Enter exactly what the customer paid you. This is sent to Hunarmand for the commission on this job.</Text>
          <Input placeholder={`e.g. ${booking.pricing.cashToCollect}`} keyboardType="number-pad" value={cashAmount} onChangeText={setCashAmount} />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title="Confirm cash received" onPress={recordCash} loading={recording} />
        </Card>
      )}
      {awaitingCashConfirm && (
        <Card style={styles.waitCard}>
          <Text style={typography.h3}>Waiting for the customer</Text>
          <Text style={typography.bodyMuted}>You recorded {formatPKR(booking.cod.amount)} collected. The job will close once the customer confirms in their app.</Text>
        </Card>
      )}
      {awaitingOnlineConfirm && (
        <Card style={styles.waitCard}>
          <Text style={typography.h3}>Waiting for the customer to confirm</Text>
          <Text style={typography.bodyMuted}>Your proof has been sent. Once the customer confirms, payment goes to our team for release.</Text>
        </Card>
      )}

      {charges.data?.length > 0 && (
        <>
          <Text style={[typography.h3, styles.sectionTitle]}>Extra charges</Text>
          {charges.data.map((c) => (
            <AdditionalChargeCard key={c.id} charge={c} role="vendor" onMarkCollected={async () => { await bookingsApi.markChargeCollected(c.id); charges.run(); }} />
          ))}
        </>
      )}
      {canRequestCharge && !requestingCharge && (
        <Button title="Found extra work? Request an additional charge" variant="outline" onPress={() => setRequestingCharge(true)} style={styles.chargeToggle} />
      )}
      {canRequestCharge && requestingCharge && (
        <Card style={styles.waitCard}>
          <Text style={typography.h3}>Request additional charge</Text>
          <Input label="Amount (Rs.)" keyboardType="number-pad" value={chargeAmount} onChangeText={setChargeAmount} />
          <Input label="Why is this needed?" multiline numberOfLines={3} value={chargeReason} onChangeText={setChargeReason} style={{ height: 80 }} />
          {chargeError ? <Text style={styles.error}>{chargeError}</Text> : null}
          <View style={styles.actionsRow}>
            <Button title="Cancel" variant="ghost" onPress={() => setRequestingCharge(false)} fullWidth={false} style={{ flex: 1 }} />
            <Button title="Send to customer" onPress={submitCharge} loading={chargeSubmitting} fullWidth={false} style={{ flex: 1 }} />
          </View>
        </Card>
      )}

      <Text style={[typography.h3, styles.sectionTitle]}>Status</Text>
      <StatusTimeline timeline={booking.timeline} />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.md, gap: spacing.sm },
  customerCard: { marginBottom: spacing.md },
  price: { fontWeight: '700', color: colors.primaryDark, marginTop: spacing.xs },
  actionsRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  primaryBtn: { marginBottom: spacing.md },
  waitCard: { backgroundColor: colors.light, marginBottom: spacing.md },
  chargeToggle: { marginBottom: spacing.md },
  error: { color: colors.danger, marginBottom: spacing.sm },
  sectionTitle: { marginTop: spacing.md, marginBottom: spacing.sm },
});
