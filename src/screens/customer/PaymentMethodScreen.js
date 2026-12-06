import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import ScreenContainer from '../../components/ScreenContainer';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { PAYMENT_METHODS } from '../../config/constants';
import { colors, spacing, typography, radius } from '../../config/theme';

export default function PaymentMethodScreen({ route, navigation }) {
  const { bookingId } = route.params;
  const [method, setMethod] = useState(null);
  const [mobileNumber, setMobileNumber] = useState('');

  const onContinue = () => navigation.navigate('PaymentProcessing', { bookingId, method, mobileNumber });

  return (
    <ScreenContainer>
      <Text style={typography.h2}>How would you like to pay?</Text>
      <View style={styles.list}>
        {PAYMENT_METHODS.map((m) => (
          <Pressable key={m.id} style={[styles.option, method === m.id && styles.optionActive]} onPress={() => setMethod(m.id)}>
            <Icon name={m.icon} size={20} color={method === m.id ? colors.primary : colors.textMuted} />
            <Text style={[typography.body, method === m.id && { color: colors.primaryDark, fontWeight: '700' }]}>{m.label}</Text>
            {method === m.id ? <Icon name="check-circle" size={18} color={colors.primary} style={styles.check} /> : null}
          </Pressable>
        ))}
      </View>
      {method === 'EASYPAISA' ? <Input label="Easypaisa mobile number" placeholder="03XX XXXXXXX" keyboardType="phone-pad" value={mobileNumber} onChangeText={setMobileNumber} /> : null}
      {method === 'COD' ? <Text style={[typography.bodyMuted, styles.codNote]}>You'll pay the vendor directly in cash once the work is done and you confirm it in the app.</Text> : null}
      <Button title="Continue" onPress={onContinue} disabled={!method || (method === 'EASYPAISA' && mobileNumber.length < 10)} style={styles.submit} />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  list: { gap: spacing.sm, marginVertical: spacing.lg },
  option: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md },
  optionActive: { borderColor: colors.primary, backgroundColor: colors.light },
  check: { marginLeft: 'auto' },
  codNote: { marginBottom: spacing.md },
  submit: { marginTop: spacing.md },
});
