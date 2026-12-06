import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import ScreenContainer from '../../components/ScreenContainer';
import Button from '../../components/Button';
import { colors, spacing, typography } from '../../config/theme';
import * as paymentsApi from '../../api/payments';
import * as bookingsApi from '../../api/bookings';

// Drives the whole pay flow: create the payment, then either show the JazzCash hosted checkout in a WebView
// (locked to that one URL) or poll status for Easypaisa/COD until the backend confirms it server-side.
export default function PaymentProcessingScreen({ route, navigation }) {
  const { bookingId, method, mobileNumber } = route.params;
  const [phase, setPhase] = useState('starting'); // starting | checkout | polling | success | failed
  const [checkoutUrl, setCheckoutUrl] = useState(null);
  const [paymentId, setPaymentId] = useState(null);
  const [error, setError] = useState(null);
  const pollRef = useRef(null);
  const idempotencyKey = useRef(`pay-${bookingId}-${Date.now()}`);

  useEffect(() => {
    (async () => {
      try {
        const res = await paymentsApi.createPayment({ bookingId, method, wallet: method === 'EASYPAISA' ? { mobileNumber } : undefined }, idempotencyKey.current);
        setPaymentId(res.payment.id);
        if (method === 'JAZZCASH') { setCheckoutUrl(res.checkoutUrl); setPhase('checkout'); }
        else if (method === 'COD') { setPhase('success'); }
        else { setPhase('polling'); }
      } catch (e) { setError(e.message); setPhase('failed'); }
    })();
    return () => clearInterval(pollRef.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase !== 'polling' || !paymentId) return undefined;
    pollRef.current = setInterval(async () => {
      const p = await paymentsApi.getPayment(paymentId);
      if (p.status === 'PAID') { clearInterval(pollRef.current); setPhase('success'); }
      else if (['FAILED', 'EXPIRED'].includes(p.status)) { clearInterval(pollRef.current); setError('Payment was not completed.'); setPhase('failed'); }
    }, 3000);
    return () => clearInterval(pollRef.current);
  }, [phase, paymentId]);

  const onWebViewNav = async (navState) => {
    if (navState.url.includes('/payments/return/jazzcash')) { setPhase('polling'); setCheckoutUrl(null); }
  };

  if (phase === 'checkout' && checkoutUrl) {
    return (
      <View style={{ flex: 1 }}>
        <WebView source={{ uri: checkoutUrl }} onNavigationStateChange={onWebViewNav} startInLoadingState renderLoading={() => <ActivityIndicator style={StyleSheet.absoluteFill} color={colors.primary} />} />
      </View>
    );
  }

  return (
    <ScreenContainer scroll={false} style={styles.center}>
      {['starting', 'polling'].includes(phase) && (
        <>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[typography.h3, styles.msg]}>{phase === 'polling' ? 'Confirming your payment…' : 'Starting payment…'}</Text>
          {method === 'EASYPAISA' && phase === 'polling' ? <Text style={typography.bodyMuted}>Approve the request in your Easypaisa app</Text> : null}
        </>
      )}
      {phase === 'success' && (
        <>
          <Text style={styles.successIcon}>✓</Text>
          <Text style={typography.h2}>{method === 'COD' ? 'Booking confirmed' : 'Payment received'}</Text>
          <Text style={[typography.bodyMuted, styles.msg]}>{method === 'COD' ? 'Pay the vendor in cash once the work is done.' : 'Your payment is held safely until the job is complete.'}</Text>
          <Button title="View booking" onPress={() => navigation.reset({ index: 0, routes: [{ name: 'CustomerTabs' }, { name: 'BookingDetails', params: { id: bookingId } }] })} style={styles.msg} />
        </>
      )}
      {phase === 'failed' && (
        <>
          <Text style={typography.h2}>Payment not completed</Text>
          <Text style={[typography.bodyMuted, styles.msg]}>{error}</Text>
          <Button title="Try again" onPress={() => navigation.replace('PaymentMethod', { bookingId })} style={styles.msg} />
        </>
      )}
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', flex: 1, gap: spacing.sm },
  msg: { textAlign: 'center', marginTop: spacing.sm },
  successIcon: { fontSize: 48, color: colors.success },
});
