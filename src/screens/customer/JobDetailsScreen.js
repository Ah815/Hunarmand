import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import QuoteCard from '../../components/QuoteCard';
import EmptyState from '../../components/EmptyState';
import LoadingState from '../../components/LoadingState';
import Badge from '../../components/Badge';
import { useApi } from '../../hooks/useApi';
import * as jobsApi from '../../api/jobs';
import * as chatApi from '../../api/chat';
import { colors, spacing, typography } from '../../config/theme';

const SORTS = [{ id: 'newest', label: 'Newest' }, { id: 'price', label: 'Price' }, { id: 'rating', label: 'Rating' }, { id: 'duration', label: 'Duration' }];

export default function JobDetailsScreen({ route, navigation }) {
  const { id } = route.params;
  const [sort, setSort] = useState('newest');
  const job = useApi(() => jobsApi.getJob(id), [id]);
  const quotes = useApi(() => jobsApi.listQuotes(id, { sort }), [id, sort]);
  const [accepting, setAccepting] = useState(null);

  useFocusEffect(useCallback(() => { job.run(); quotes.run(); }, [job.run, quotes.run]));

  const onAccept = async (quoteId) => {
    setAccepting(quoteId);
    try {
      const res = await jobsApi.acceptQuote(quoteId);
      navigation.replace('BookingSummary', { bookingId: res.bookingId });
    } catch (e) { setAccepting(null); }
  };
  const onChat = async (quote) => {
    const conv = await chatApi.openConversation({ jobId: id, vendorId: quote.vendor.id });
    navigation.navigate('ChatRoom', { conversationId: conv.id, otherName: quote.vendor.name });
  };

  if (job.loading && !job.data) return <LoadingState />;
  return (
    <ScreenContainer>
      {job.data && (
        <View style={styles.jobCard}>
          <Text style={typography.h2}>{job.data.title}</Text>
          <Text style={typography.bodyMuted}>{job.data.description}</Text>
        </View>
      )}
      <View style={styles.sortRow}>
        <Text style={typography.h3}>{quotes.data?.length || 0} quotes</Text>
        <FlatList data={SORTS} horizontal keyExtractor={(s) => s.id} showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}
          renderItem={({ item }) => <Pressable onPress={() => setSort(item.id)}><Badge label={item.label} tone={sort === item.id ? 'success' : 'neutral'} /></Pressable>} />
      </View>
      {quotes.loading && !quotes.data ? <LoadingState /> : (quotes.data?.length ? (
        quotes.data.map((q) => <QuoteCard key={q.id} quote={q} onAccept={() => onAccept(q.id)} onChat={() => onChat(q)} />)
      ) : (
        <EmptyState title="No quotes yet" subtitle="Nearby vendors will send quotes soon. We'll notify you." />
      ))}
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  jobCard: { marginBottom: spacing.lg },
  sortRow: { marginBottom: spacing.md, gap: spacing.sm },
});
