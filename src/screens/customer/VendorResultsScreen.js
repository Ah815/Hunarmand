import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useRoute } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import Input from '../../components/Input';
import VendorCard from '../../components/VendorCard';
import EmptyState from '../../components/EmptyState';
import LoadingState from '../../components/LoadingState';
import { Pressable } from 'react-native';
import Badge from '../../components/Badge';
const BadgePress = ({ label, active, accent, onPress }) => (
  <Pressable onPress={onPress}><Badge label={label} tone={active ? (accent ? 'accent' : 'success') : 'neutral'} /></Pressable>
);
import { searchVendorsThunk, selectVendorResults, fetchCategories, selectCategories } from '../../redux/slices/vendorSearchSlice';
import { selectCurrentLocation } from '../../redux/slices/locationSlice';
import { spacing, typography } from '../../config/theme';

const SORTS = [{ id: 'distance', label: 'Nearest' }, { id: 'rating', label: 'Top rated' }, { id: 'price', label: 'Lowest price' }, { id: 'experience', label: 'Most experienced' }];

export default function VendorResultsScreen({ navigation }) {
  const route = useRoute();
  const dispatch = useDispatch();
  const results = useSelector(selectVendorResults);
  const categories = useSelector(selectCategories);
  const location = useSelector(selectCurrentLocation);
  const status = useSelector((s) => s.vendorSearch.status);
  const [q, setQ] = useState(route.params?.q || '');
  const [categoryId, setCategoryId] = useState(route.params?.categoryId);
  const [sort, setSort] = useState('distance');

  const runSearch = useCallback(() => {
    dispatch(searchVendorsThunk({ q: q || undefined, categoryId, sort, lat: location?.lat, lng: location?.lng, verifiedOnly: true }));
  }, [dispatch, q, categoryId, sort, location]);

  useEffect(() => { dispatch(fetchCategories()); }, [dispatch]);
  useEffect(() => { runSearch(); }, [runSearch]);

  return (
    <ScreenContainer scroll={false} padded={false}>
      <View style={styles.header}>
        <Input placeholder="Search vendors, skills..." value={q} onChangeText={setQ} onSubmitEditing={runSearch} style={{ marginBottom: 0 }} />
        <FlatList
          data={[{ id: undefined, name: 'All' }, ...categories]} horizontal showsHorizontalScrollIndicator={false} keyExtractor={(c) => String(c.id)}
          contentContainerStyle={styles.chipRow}
          renderItem={({ item }) => <BadgePress label={item.name} active={categoryId === item.id} onPress={() => setCategoryId(item.id)} />}
        />
        <FlatList
          data={SORTS} horizontal showsHorizontalScrollIndicator={false} keyExtractor={(s) => s.id}
          contentContainerStyle={styles.chipRow}
          renderItem={({ item }) => <BadgePress label={item.label} active={sort === item.id} accent onPress={() => setSort(item.id)} />}
        />
      </View>
      {status === 'loading' && results.length === 0 ? <LoadingState /> : (
        <FlatList
          data={results} keyExtractor={(v) => v.id} contentContainerStyle={styles.list}
          renderItem={({ item }) => <VendorCard vendor={item} onPress={() => navigation.navigate('VendorProfile', { id: item.id })} />}
          ListEmptyComponent={<EmptyState title="No vendors found" subtitle="Try a different category or widen your search radius." />}
        />
      )}
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  header: { padding: spacing.lg, paddingBottom: spacing.sm, gap: spacing.sm },
  chipRow: { gap: spacing.sm, paddingVertical: 2 },
  list: { padding: spacing.lg, paddingTop: spacing.sm },
});
