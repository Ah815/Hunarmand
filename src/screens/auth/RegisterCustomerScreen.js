import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useDispatch } from 'react-redux';
import ScreenContainer from '../../components/ScreenContainer';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { registerCustomerThunk } from '../../redux/slices/authSlice';
import { colors, spacing, typography } from '../../config/theme';

export default function RegisterCustomerScreen({ navigation }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({ fullName: '', phone: '', city: '', password: '' });
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState(null);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const onContinue = () => {
    setError(null);
    if (!form.fullName || !form.phone || !form.city || form.password.length < 8) { setError('Please fill in every field. Password needs at least 8 characters.'); return; }
    if (!accepted) { setError('Please accept the Terms & Privacy Policy to continue.'); return; }
    navigation.navigate('OtpVerify', {
      phone: normalizeDisplay(form.phone),
      onVerified: async (idToken) => {
        await dispatch(registerCustomerThunk({ ...form, phone: normalizeDisplay(form.phone), firebaseIdToken: idToken, acceptTerms: true })).unwrap();
      },
    });
  };
  const normalizeDisplay = (p) => (p.startsWith('+92') ? p : `+92${p.replace(/^0/, '')}`);

  return (
    <ScreenContainer>
      <Text style={typography.h1}>Create your account</Text>
      <Text style={[typography.bodyMuted, styles.subtitle]}>Find and book trusted professionals near you</Text>
      <Input label="Full name" value={form.fullName} onChangeText={set('fullName')} autoComplete="name" />
      <Input label="Phone number" placeholder="03XX XXXXXXX" keyboardType="phone-pad" value={form.phone} onChangeText={set('phone')} />
      <Input label="City" value={form.city} onChangeText={set('city')} />
      <Input label="Password" secureTextEntry secureToggle value={form.password} onChangeText={set('password')} />
      <TermsCheckbox accepted={accepted} onToggle={() => setAccepted((a) => !a)} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Continue" onPress={onContinue} style={styles.submit} />
    </ScreenContainer>
  );
}

function TermsCheckbox({ accepted, onToggle }) {
  return (
    <View style={styles.termsRow}>
      <Text onPress={onToggle} style={[styles.checkbox, accepted && styles.checkboxOn]}>{accepted ? '✓' : ''}</Text>
      <Text style={typography.bodyMuted} onPress={onToggle}>I agree to the Terms of Service and Privacy Policy</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  subtitle: { marginBottom: spacing.lg },
  submit: { marginTop: spacing.sm },
  error: { color: colors.danger, marginBottom: spacing.sm },
  termsRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginVertical: spacing.md },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: colors.primary, textAlign: 'center', color: colors.white, backgroundColor: 'transparent', lineHeight: 20 },
  checkboxOn: { backgroundColor: colors.primary },
});
