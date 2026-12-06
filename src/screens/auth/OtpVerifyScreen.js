import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Input from '../../components/Input';
import Button from '../../components/Button';
import ScreenContainer from '../../components/ScreenContainer';
import { colors, spacing, typography } from '../../config/theme';
import { sendOtp, confirmOtpAndGetIdToken } from './firebasePhoneAuth';

// Generic OTP screen used by both registration flows and password reset. `route.params.onVerified(idToken)`
// receives the Firebase ID token, which the caller sends to our backend to prove the phone is really theirs.
export default function OtpVerifyScreen({ route, navigation }) {
  const { phone, onVerified } = route.params;
  const [code, setCode] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resendIn, setResendIn] = useState(30);
  const timer = useRef(null);

  const requestCode = async () => {
    setError(null);
    try { setConfirmation(await sendOtp(phone)); setResendIn(30); }
    catch (e) { setError('Could not send the code. Check the number and try again.'); }
  };

  useEffect(() => { requestCode(); return () => clearInterval(timer.current); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    timer.current = setInterval(() => setResendIn((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(timer.current);
  }, [confirmation]);

  const onSubmit = async () => {
    setError(null); setLoading(true);
    try {
      const idToken = await confirmOtpAndGetIdToken(confirmation, code);
      await onVerified(idToken);
    } catch (e) { setError(e.code === 'auth/invalid-verification-code' ? 'That code is not correct.' : e.message || 'Verification failed'); }
    finally { setLoading(false); }
  };

  return (
    <ScreenContainer>
      <Text style={typography.h1}>Verify your number</Text>
      <Text style={[typography.bodyMuted, styles.subtitle]}>We sent a 6-digit code to {phone}</Text>
      <Input placeholder="123456" keyboardType="number-pad" maxLength={6} value={code} onChangeText={setCode} style={styles.otpInput} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Verify" onPress={onSubmit} loading={loading} disabled={code.length < 6} />
      <View style={styles.resendRow}>
        <Text
          style={[styles.resend, resendIn > 0 && styles.resendDisabled]}
          onPress={resendIn === 0 ? requestCode : undefined}
        >
          {resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
        </Text>
      </View>
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  subtitle: { marginBottom: spacing.lg },
  otpInput: { textAlign: 'center', letterSpacing: 8, fontSize: 20 },
  error: { color: colors.danger, marginBottom: spacing.sm },
  resendRow: { alignItems: 'center', marginTop: spacing.lg },
  resend: { color: colors.primary, fontWeight: '700' },
  resendDisabled: { color: colors.textMuted },
});
