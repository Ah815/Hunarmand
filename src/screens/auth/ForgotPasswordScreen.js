import React, { useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import ScreenContainer from '../../components/ScreenContainer';
import Input from '../../components/Input';
import Button from '../../components/Button';
import * as authApi from '../../api/auth';
import { colors, spacing, typography } from '../../config/theme';

export default function ForgotPasswordScreen({ navigation }) {
  const [phone, setPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState(null);
  const normalizeDisplay = (p) => (p.startsWith('+92') ? p : `+92${p.replace(/^0/, '')}`);

  const onContinue = () => {
    setError(null);
    if (!phone || newPassword.length < 8) { setError('Enter your phone number and a new password (8+ characters).'); return; }
    const fullPhone = normalizeDisplay(phone);
    navigation.navigate('OtpVerify', {
      phone: fullPhone,
      onVerified: async (idToken) => {
        await authApi.resetPassword({ phone: fullPhone, firebaseIdToken: idToken, newPassword });
        navigation.navigate('Login');
      },
    });
  };

  return (
    <ScreenContainer>
      <Text style={typography.h1}>Reset your password</Text>
      <Text style={[typography.bodyMuted, styles.subtitle]}>We'll send a code to verify it's you</Text>
      <Input label="Phone number" placeholder="03XX XXXXXXX" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
      <Input label="New password" secureTextEntry secureToggle value={newPassword} onChangeText={setNewPassword} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Send code" onPress={onContinue} style={styles.submit} />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({ subtitle: { marginBottom: spacing.lg }, submit: { marginTop: spacing.sm }, error: { color: colors.danger, marginBottom: spacing.sm } });
