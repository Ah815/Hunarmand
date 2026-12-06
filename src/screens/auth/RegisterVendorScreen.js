import React, { useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { useDispatch } from 'react-redux';
import ScreenContainer from '../../components/ScreenContainer';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { registerVendorThunk } from '../../redux/slices/authSlice';
import { colors, spacing, typography } from '../../config/theme';

export default function RegisterVendorScreen({ navigation }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({ fullName: '', phone: '', city: '', password: '' });
  const [error, setError] = useState(null);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const normalizeDisplay = (p) => (p.startsWith('+92') ? p : `+92${p.replace(/^0/, '')}`);

  const onContinue = () => {
    setError(null);
    if (!form.fullName || !form.phone || !form.city || form.password.length < 8) { setError('Please fill in every field. Password needs at least 8 characters.'); return; }
    navigation.navigate('OtpVerify', {
      phone: normalizeDisplay(form.phone),
      onVerified: async (idToken) => {
        await dispatch(registerVendorThunk({ ...form, phone: normalizeDisplay(form.phone), firebaseIdToken: idToken, acceptTerms: true })).unwrap();
      },
    });
  };

  return (
    <ScreenContainer>
      <Text style={typography.h1}>Join as a professional</Text>
      <Text style={[typography.bodyMuted, styles.subtitle]}>Get jobs from customers near you. You'll complete your profile and verification next.</Text>
      <Input label="Full name" value={form.fullName} onChangeText={set('fullName')} />
      <Input label="Phone number" placeholder="03XX XXXXXXX" keyboardType="phone-pad" value={form.phone} onChangeText={set('phone')} />
      <Input label="City" value={form.city} onChangeText={set('city')} />
      <Input label="Password" secureTextEntry secureToggle value={form.password} onChangeText={set('password')} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Continue" onPress={onContinue} style={styles.submit} />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({ subtitle: { marginBottom: spacing.lg }, submit: { marginTop: spacing.sm }, error: { color: colors.danger, marginBottom: spacing.sm } });
