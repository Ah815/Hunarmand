import React, { useCallback } from 'react';
import { FlatList, View, Text, Image, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import { fetchConversations, selectConversations } from '../../redux/slices/chatSlice';
import { colors, spacing, typography, radius } from '../../config/theme';
import { initials, formatDateTime } from '../../utils/formatters';

export default function ChatListScreen({ navigation }) {
  const dispatch = useDispatch();
  const conversations = useSelector(selectConversations);
  useFocusEffect(useCallback(() => { dispatch(fetchConversations()); }, [dispatch]));

  return (
    <ScreenContainer scroll={false}>
      <Text style={[typography.h1, styles.title]}>Messages</Text>
      <FlatList
        data={conversations} keyExtractor={(c) => c.id}
        renderItem={({ item }) => (
          <Card onPress={() => navigation.navigate('ChatRoom', { conversationId: item.id, otherName: item.other.name })} style={styles.row}>
            <View style={styles.rowInner}>
              {item.other.avatar?.url ? <Image source={{ uri: item.other.avatar.url }} style={styles.avatar} /> : (
                <View style={[styles.avatar, styles.avatarFallback]}><Text style={styles.avatarText}>{initials(item.other.name)}</Text></View>
              )}
              <View style={{ flex: 1 }}>
                <View style={styles.topRow}>
                  <Text style={typography.h3} numberOfLines={1}>{item.other.name}</Text>
                  {item.lastMessage?.at ? <Text style={typography.caption}>{formatDateTime(item.lastMessage.at)}</Text> : null}
                </View>
                <View style={styles.topRow}>
                  <Text style={typography.bodyMuted} numberOfLines={1}>{item.lastMessage?.text || item.jobTitle}</Text>
                  {item.unread > 0 ? <Badge label={String(item.unread)} tone="accent" /> : null}
                </View>
              </View>
            </View>
          </Card>
        )}
        ListEmptyComponent={<EmptyState title="No conversations yet" subtitle="Chats with vendors and customers appear here." />}
      />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  title: { marginBottom: spacing.md },
  row: { marginBottom: spacing.sm },
  rowInner: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 48, height: 48, borderRadius: radius.pill },
  avatarFallback: { backgroundColor: colors.light, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.primaryDark, fontWeight: '700' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
});
