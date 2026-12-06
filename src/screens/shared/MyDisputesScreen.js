import React, { useCallback, useState } from 'react';
import { FlatList, View, Text, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import Card from '../../components/Card';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import * as miscApi from '../../api/misc';
import { spacing, typography } from '../../config/theme';
import { formatDate } from '../../utils/formatters';
import { DISPUTE_REASONS } from '../../config/constants';

const reasonLabel = (id) => DISPUTE_REASONS.find((r) => r.id === id)?.label || id;

export default function MyDisputesScreen({ navigation }) {
  const [items, setItems] = useState([]);
  useFocusEffect(useCallback(() => { miscApi.listMyDisputes().then(setItems); }, []));

  return (
    <ScreenContainer scroll={false}>
      <FlatList
        data={items} keyExtractor={(d) => d.id}
        renderItem={({ item }) => (
          <Card style={styles.row} onPress={() => navigation.navigate('DisputeDetail', { id: item.id })}>
            <View style={{ flex: 1 }}>
              <Text style={typography.h3}>{reasonLabel(item.reason)}</Text>
              <Text style={typography.bodyMuted} numberOfLines={1}>{item.description}</Text>
              <Text style={typography.caption}>{formatDate(item.createdAt)}</Text>
            </View>
            <StatusBadge status={item.status} />
          </Card>
        )}
        ListEmptyComponent={<EmptyState title="No disputes" subtitle="Issues you raise on a booking will show up here." />}
      />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.sm } });
