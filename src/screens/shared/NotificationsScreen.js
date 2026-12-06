import React, { useCallback, useEffect } from 'react';
import { FlatList, Text, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import { fetchNotifications, markAllRead, selectNotifications } from '../../redux/slices/notificationSlice';
import { colors, spacing, typography } from '../../config/theme';
import { formatDateTime } from '../../utils/formatters';

export default function NotificationsScreen() {
  const dispatch = useDispatch();
  const items = useSelector(selectNotifications);
  useFocusEffect(useCallback(() => { dispatch(fetchNotifications({})); dispatch(markAllRead()); }, [dispatch]));

  return (
    <ScreenContainer scroll={false}>
      <FlatList
        data={items} keyExtractor={(n) => n.id}
        renderItem={({ item }) => (
          <Card style={[styles.item, !item.isRead && styles.unread]}>
            <Text style={typography.h3}>{item.title}</Text>
            <Text style={typography.bodyMuted}>{item.body}</Text>
            <Text style={typography.caption}>{formatDateTime(item.createdAt)}</Text>
          </Card>
        )}
        ListEmptyComponent={<EmptyState title="You're all caught up" subtitle="New notifications will appear here." />}
      />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({ item: { marginBottom: spacing.sm }, unread: { borderColor: colors.primary } });
