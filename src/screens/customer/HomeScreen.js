import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import ScreenContainer from '../../components/ScreenContainer';
import Input from '../../components/Input';
import Card from '../../components/Card';
import BookingCard from '../../components/BookingCard';
import { selectUser } from '../../redux/slices/authSlice';
import { fetchCategories, selectCategories } from '../../redux/slices/vendorSearchSlice';
import { fetchBookings, selectBookings } from '../../redux/slices/bookingSlice';
import { colors, spacing, typography, radius } from '../../config/theme';

export default function HomeScreen({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const categories = useSelector(selectCategories);
  const bookings = useSelector(selectBookings);
  const [query, setQuery] = useState('');

  useEffect(() => { dispatch(fetchCategories()); }, [dispatch]);
  useFocusEffect(useCallback(() => { dispatch(fetchBookings({ group: 'active', limit: 5 })); }, [dispatch]));

  const goSearch = () => navigation.navigate('Explore', { screen: 'Explore', params: { q: query } });

  return (
    <ScreenContainer>
      <Text style={typography.h1}>Good day, {user?.fullName?.split(' ')[0]} 👋</Text>
      <Pressable onPress={goSearch}>
        <View pointerEvents="none">
          <Input placeholder="Search for a service (e.g. Electrician)" value={query} onChangeText={setQuery} style={styles.search} />
        </View>
      </Pressable>

      <Text style={[typography.h3, styles.sectionTitle]}>Popular services</Text>
      <FlatList
        data={categories} horizontal showsHorizontalScrollIndicator={false} keyExtractor={(c) => c.id}
        contentContainerStyle={{ gap: spacing.sm }}
        renderItem={({ item }) => (
          <Pressable style={styles.catChip} onPress={() => navigation.navigate('Explore', { screen: 'Explore', params: { categoryId: item.id, categoryName: item.name } })}>
            <View style={styles.catIcon}><Icon name={item.icon === 'zap' ? 'zap' : 'tool'} size={20} color={colors.primaryDark} /></View>
            <Text style={styles.catLabel} numberOfLines={1}>{item.name}</Text>
          </Pressable>
        )}
      />

      <View style={styles.postJobRow}>
        <Card style={styles.postJobCard} onPress={() => navigation.navigate('CreateJob')}>
          <Icon name="camera" size={22} color={colors.primary} />
          <Text style={[typography.h3, { marginTop: spacing.sm }]}>Post a custom job</Text>
          <Text style={typography.bodyMuted}>Describe the problem, add photos, get quotes from nearby vendors</Text>
        </Card>
      </View>

      {bookings.length > 0 && (
        <>
          <Text style={[typography.h3, styles.sectionTitle]}>Active jobs</Text>
          {bookings.map((b) => <BookingCard key={b.id} booking={b} onPress={() => navigation.navigate('BookingDetails', { id: b.id })} />)}
        </>
      )}
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  search: { marginTop: spacing.md },
  sectionTitle: { marginTop: spacing.xl, marginBottom: spacing.md },
  catChip: { alignItems: 'center', width: 76 },
  catIcon: { width: 56, height: 56, borderRadius: radius.lg, backgroundColor: colors.light, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xs },
  catLabel: { fontSize: 12, textAlign: 'center', color: colors.text },
  postJobRow: { marginTop: spacing.lg },
  postJobCard: { backgroundColor: colors.light, borderColor: colors.primary + '33' },
});
