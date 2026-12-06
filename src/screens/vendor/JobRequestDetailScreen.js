import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image, FlatList } from 'react-native';
import ScreenContainer from '../../components/ScreenContainer';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import LoadingState from '../../components/LoadingState';
import { useApi } from '../../hooks/useApi';
import * as jobsApi from '../../api/jobs';
import * as chatApi from '../../api/chat';
import { colors, spacing, typography, radius } from '../../config/theme';
import { formatDate, formatDistance, formatPKR } from '../../utils/formatters';

export default function JobRequestDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { data: job, loading, run } = useApi(() => jobsApi.getJob(id), [id]);
  useEffect(() => { run(); }, [run]);

  const onChat = async () => {
    const conv = await chatApi.openConversation({ jobId: id });
    navigation.navigate('ChatRoom', { conversationId: conv.id, otherName: 'Customer' });
  };

  if (loading && !job) return <LoadingState />;
  if (!job) return null;

  return (
    <ScreenContainer>
      <Text style={typography.h1}>{job.title}</Text>
      <View style={styles.metaRow}>
        <Text style={typography.bodyMuted}>{formatDate(job.preferredDate)}</Text>
        {job.distanceKm != null ? <Text style={typography.bodyMuted}> · {formatDistance(job.distanceKm)} away</Text> : null}
        {job.budget ? <Text style={typography.bodyMuted}> · Budget {formatPKR(job.budget)}</Text> : null}
      </View>
      <Text style={[typography.body, styles.description]}>{job.description}</Text>
      {job.city ? <Text style={typography.caption}>{job.area ? `${job.area}, ` : ''}{job.city}</Text> : null}

      {job.media?.length > 0 && (
        <FlatList data={job.media} horizontal keyExtractor={(m, i) => String(i)} contentContainerStyle={{ gap: spacing.sm, marginVertical: spacing.md }}
          renderItem={({ item }) => <Image source={{ uri: item.thumbnailUrl || item.url }} style={styles.img} />} />
      )}

      <View style={styles.actions}>
        <Button title="Chat" variant="outline" onPress={onChat} fullWidth={false} style={{ flex: 1 }} />
        {job.myQuote ? (
          <View style={{ flex: 2 }}><Badge label={`You quoted ${formatPKR(job.myQuote.price)}`} tone="success" /></View>
        ) : (
          <Button title="Send a quote" onPress={() => navigation.navigate('SubmitQuote', { jobId: id })} fullWidth={false} style={{ flex: 2 }} />
        )}
      </View>
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  metaRow: { flexDirection: 'row', marginTop: spacing.xs, marginBottom: spacing.md },
  description: { marginBottom: spacing.sm },
  img: { width: 120, height: 120, borderRadius: radius.md },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg, alignItems: 'center' },
});
