import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import ScreenContainer from '../../components/ScreenContainer';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import * as miscApi from '../../api/misc';
import { colors, spacing, typography } from '../../config/theme';

const FAQS = [
  ['How do payments work?', 'For JazzCash and Easypaisa, your payment is held securely and only released to the vendor once you confirm the work is done. For cash jobs, you pay the vendor directly after the work and confirm it in the app.'],
  ['What if the vendor doesn\'t show up?', 'You can cancel the booking from the booking details screen, or raise a dispute if you already paid.'],
  ['How do I become a verified vendor?', 'Complete your profile and submit your CNIC from the Profile tab. Our team reviews it within 1–2 business days.'],
  ['Is my location private?', 'Vendors only see your exact address after you confirm a booking. Before that, they only see the general area.'],
];

export default function HelpSupportScreen() {
  const [category, setCategory] = useState('Other');
  const [description, setDescription] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const submit = async () => {
    if (description.trim().length < 10) { setError('Please describe your issue (at least 10 characters).'); return; }
    setSending(true); setError(null);
    try { await miscApi.submitComplaint({ targetType: 'general', category, description }); setSent(true); setDescription(''); }
    catch (e) { setError(e.message); }
    finally { setSending(false); }
  };

  return (
    <ScreenContainer>
      <Text style={typography.h2}>Frequently asked questions</Text>
      {FAQS.map(([q, a]) => (
        <Card key={q} style={styles.faqCard}>
          <Text style={typography.h3}>{q}</Text>
          <Text style={typography.bodyMuted}>{a}</Text>
        </Card>
      ))}

      <Text style={[typography.h2, styles.sectionTitle]}>Contact support</Text>
      <Card>
        <Input label="What's this about?" value={category} onChangeText={setCategory} />
        <Input label="Describe your issue" multiline numberOfLines={4} value={description} onChangeText={setDescription} style={{ height: 100 }} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {sent ? <Text style={styles.success}>Thanks — our team will get back to you soon.</Text> : null}
        <Button title="Submit" onPress={submit} loading={sending} />
      </Card>
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  faqCard: { marginBottom: spacing.sm },
  sectionTitle: { marginTop: spacing.lg, marginBottom: spacing.md },
  error: { color: colors.danger, marginBottom: spacing.sm },
  success: { color: colors.success, marginBottom: spacing.sm },
});
