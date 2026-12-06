import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import ScreenContainer from '../../components/ScreenContainer';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { loginThunk } from '../../redux/slices/authSlice';
import { colors, spacing, typography } from '../../config/theme';

export default function LoginScreen({ navigation }) {
  const dispatch = useDispatch();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setError(null); setLoading(true);
    try { await dispatch(loginThunk({ phone, password })).unwrap(); }
    catch (e) { setError(e.message || 'Could not sign in'); }
    finally { setLoading(false); }
  };

  return (
    <ScreenContainer>
      <Text style={typography.h1}>Welcome back</Text>
      <Text style={[typography.bodyMuted, styles.subtitle]}>Sign in to continue</Text>
      <Input label="Phone number" placeholder="03XX XXXXXXX" keyboardType="phone-pad" value={phone} onChangeText={setPhone} autoComplete="tel" />
      <Input label="Password" placeholder="Enter your password" secureTextEntry secureToggle value={password} onChangeText={setPassword} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Sign in" onPress={onSubmit} loading={loading} style={styles.submit} />
      <Button title="Forgot password?" variant="ghost" onPress={() => navigation.navigate('ForgotPassword')} />
      <View style={styles.footer}>
        <Text style={typography.bodyMuted}>New here? </Text>
        <Text style={styles.link} onPress={() => navigation.navigate('RoleSelect')}>Create an account</Text>
      </View>
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  subtitle: { marginBottom: spacing.lg },
  submit: { marginTop: spacing.sm },
  error: { color: colors.danger, marginBottom: spacing.sm },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg },
  link: { color: colors.primary, fontWeight: '700' },
});
