import React, { useCallback, useState } from 'react';
import { FlatList } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import BookingCard from '../../components/BookingCard';
import EmptyState from '../../components/EmptyState';
import Badge from '../../components/Badge';
import { Pressable, View } from 'react-native';
import { fetchBookings, selectBookings } from '../../redux/slices/bookingSlice';
import { spacing } from '../../config/theme';

const GROUPS = [{ id: 'active', label: 'Active' }, { id: 'completed', label: 'Completed' }, { id: 'cancelled', label: 'Cancelled' }];

export default function MyBookingsScreen({ navigation }) {
  const dispatch = useDispatch();
  const bookings = useSelector(selectBookings);
  const [group, setGroup] = useState('active');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => { setRefreshing(true); await dispatch(fetchBookings({ group })); setRefreshing(false); }, [dispatch, group]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <ScreenContainer scroll={false} padded={false}>
      <View style={{ flexDirection: 'row', gap: spacing.sm, padding: spacing.lg, paddingBottom: spacing.sm }}>
        {GROUPS.map((g) => <Pressable key={g.id} onPress={() => setGroup(g.id)}><Badge label={g.label} tone={group === g.id ? 'success' : 'neutral'} /></Pressable>)}
      </View>
      <FlatList
        data={bookings} keyExtractor={(b) => b.id} contentContainerStyle={{ padding: spacing.lg, paddingTop: spacing.sm }}
        refreshing={refreshing} onRefresh={load}
        renderItem={({ item }) => <BookingCard booking={item} role="customer" onPress={() => navigation.navigate('BookingDetails', { id: item.id })} />}
        ListEmptyComponent={<EmptyState title="No bookings here yet" subtitle="Your bookings will show up here." />}
      />
    </ScreenContainer>
  );
}
