import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import ScreenContainer from '../../components/ScreenContainer';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { colors, spacing, typography } from '../../config/theme';
import * as jobsApi from '../../api/jobs';
import { formatPKR } from '../../utils/formatters';

export default function SubmitQuoteScreen({ route, navigation }) {
  const { jobId } = route.params;
  const [laborCost, setLaborCost] = useState('');
  const [materialCost, setMaterialCost] = useState('');
  const [duration, setDuration] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const total = (Number(laborCost) || 0) + (Number(materialCost) || 0);

  const onSubmit = async () => {
    if (!laborCost || !duration) { setError('Enter your labor cost and estimated duration.'); return; }
    setSubmitting(true); setError(null);
    try {
      await jobsApi.submitQuote(jobId, { laborCost: Number(laborCost), materialCost: Number(materialCost) || 0, estimatedDurationHours: Number(duration), message });
      navigation.goBack();
    } catch (e) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  return (
    <ScreenContainer>
      <Text style={typography.h2}>Send your quote</Text>
      <Input label="Labor cost (Rs.)" keyboardType="number-pad" value={laborCost} onChangeText={setLaborCost} />
      <Input label="Material cost (Rs., optional)" keyboardType="number-pad" value={materialCost} onChangeText={setMaterialCost} />
      <Input label="Estimated duration (hours)" keyboardType="decimal-pad" value={duration} onChangeText={setDuration} />
      <Input label="Message to customer (optional)" multiline numberOfLines={3} value={message} onChangeText={setMessage} style={{ height: 80 }} />
      <View style={styles.totalRow}><Text style={typography.h3}>Total quote</Text><Text style={styles.total}>{formatPKR(total)}</Text></View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Send quote" onPress={onSubmit} loading={submitting} />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.md, marginBottom: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
  total: { fontWeight: '800', fontSize: 18, color: colors.primaryDark },
  error: { color: colors.danger, marginBottom: spacing.sm },
});
