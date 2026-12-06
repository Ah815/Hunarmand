import React, { useEffect, useState } from 'react';
import { View, Text, Image, FlatList, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import ScreenContainer from '../../components/ScreenContainer';
import Card from '../../components/Card';
import StatusBadge from '../../components/StatusBadge';
import StatusTimeline from '../../components/StatusTimeline';
import Input from '../../components/Input';
import Button from '../../components/Button';
import LoadingState from '../../components/LoadingState';
import { useApi } from '../../hooks/useApi';
import * as miscApi from '../../api/misc';
import { colors, spacing, typography, radius } from '../../config/theme';
import { DISPUTE_REASONS } from '../../config/constants';

const reasonLabel = (id) => DISPUTE_REASONS.find((r) => r.id === id)?.label || id;

export default function DisputeDetailScreen({ route }) {
  const { id } = route.params;
  const role = useSelector((s) => s.auth.user?.role);
  const { data: dispute, loading, run } = useApi(() => miscApi.getDispute(id), [id]);
  const [response, setResponse] = useState('');
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => { run(); }, [run]);

  const sendResponse = async () => {
    if (!response.trim()) return;
    setSubmitting(true);
    try { await miscApi.respondToDispute(id, response); setResponse(''); run(); }
    finally { setSubmitting(false); }
  };

  if (loading && !dispute) return <LoadingState />;
  if (!dispute) return null;
  const open = ['OPEN', 'UNDER_REVIEW'].includes(dispute.status);
  const timeline = (dispute.timeline || []).map((t) => ({ status: t.event, at: t.at }));

  return (
    <ScreenContainer>
      <View style={styles.top}><Text style={typography.h1}>{reasonLabel(dispute.reason)}</Text><StatusBadge status={dispute.status} /></View>
      <Card style={styles.card}><Text style={typography.h3}>Description</Text><Text style={typography.body}>{dispute.description}</Text></Card>
      {dispute.vendorResponse?.text && <Card style={styles.card}><Text style={typography.h3}>Vendor's response</Text><Text style={typography.body}>{dispute.vendorResponse.text}</Text></Card>}
      {dispute.evidence?.length > 0 && (
        <Card style={styles.card}>
          <Text style={typography.h3}>Evidence</Text>
          <FlatList data={dispute.evidence} horizontal keyExtractor={(e, i) => String(i)} contentContainerStyle={{ gap: spacing.sm, marginTop: spacing.sm }}
            renderItem={({ item }) => (item.url ? <Image source={{ uri: item.thumbnailUrl || item.url }} style={styles.img} /> : null)} />
        </Card>
      )}
      {role === 'vendor' && open && !dispute.vendorResponse?.text && (
        <Card style={styles.card}>
          <Text style={typography.h3}>Add your response</Text>
          <Input placeholder="Explain your side" multiline numberOfLines={4} value={response} onChangeText={setResponse} style={{ height: 100 }} />
          <Button title="Send response" onPress={sendResponse} loading={submitting} />
        </Card>
      )}
      {dispute.decision && (
        <Card style={styles.card}><Text style={typography.h3}>Resolution</Text><Text style={typography.body}>{dispute.decision.resolution}</Text></Card>
      )}
      <Text style={[typography.h3, styles.sectionTitle]}>Timeline</Text>
      <StatusTimeline timeline={timeline} />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.md },
  card: { marginBottom: spacing.md },
  img: { width: 100, height: 100, borderRadius: radius.md },
  sectionTitle: { marginBottom: spacing.sm },
});
