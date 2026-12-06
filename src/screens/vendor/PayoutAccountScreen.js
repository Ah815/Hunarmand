import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import ScreenContainer from '../../components/ScreenContainer';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import * as vendorsApi from '../../api/vendors';
import { colors, spacing, typography, radius } from '../../config/theme';

const METHODS = [{ id: 'JAZZCASH', label: 'JazzCash' }, { id: 'EASYPAISA', label: 'Easypaisa' }, { id: 'BANK', label: 'Bank account' }];

export default function PayoutAccountScreen() {
  const [current, setCurrent] = useState(null);
  const [method, setMethod] = useState('JAZZCASH');
  const [accountNumber, setAccountNumber] = useState('');
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);

  useEffect(() => { vendorsApi.getMyVendorProfile().then((p) => setCurrent(p.payoutAccount)); }, []);

  const save = async () => {
    if (accountNumber.length < 8 || !title) { setError('Enter a valid account number and account title.'); return; }
    setSaving(true); setError(null);
    try { const res = await vendorsApi.savePayoutAccount({ method, accountNumber, title }); setCurrent(res); setDone(true); }
    catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <ScreenContainer>
      <Text style={typography.h2}>Where should we send your earnings?</Text>
      <Text style={[typography.bodyMuted, styles.subtitle]}>Admin sends your payout here after each job is approved.</Text>

      {current && !done && (
        <View style={styles.currentCard}>
          <Text style={typography.body}>Currently: {current.method} ····{current.last4}</Text>
          <Badge label={current.title} />
        </View>
      )}

      <View style={styles.methodRow}>
        {METHODS.map((m) => (
          <Pressable key={m.id} onPress={() => setMethod(m.id)}><Badge label={m.label} tone={method === m.id ? 'success' : 'neutral'} /></Pressable>
        ))}
      </View>
      <Input label={method === 'BANK' ? 'Account number / IBAN' : 'Mobile wallet number'} value={accountNumber} onChangeText={setAccountNumber} keyboardType={method === 'BANK' ? 'default' : 'phone-pad'} />
      <Input label="Account title" value={title} onChangeText={setTitle} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {done ? <Text style={styles.success}>Payout account saved. Changes take effect after a short security hold on new payouts.</Text> : null}
      <Button title="Save payout account" onPress={save} loading={saving} />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  subtitle: { marginBottom: spacing.lg },
  currentCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.light, marginBottom: spacing.lg },
  methodRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  error: { color: colors.danger, marginBottom: spacing.sm },
  success: { color: colors.success, marginBottom: spacing.sm },
});
