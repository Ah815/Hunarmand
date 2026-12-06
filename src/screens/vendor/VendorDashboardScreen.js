import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import Card from '../../components/Card';
import BookingCard from '../../components/BookingCard';
import { selectUser } from '../../redux/slices/authSlice';
import { fetchMyVendorProfile, selectVendorProfile, setOnline as setOnlineLocal } from '../../redux/slices/vendorProfileSlice';
import { fetchNearbyJobs, selectNearbyJobs } from '../../redux/slices/jobSlice';
import { fetchBookings, selectBookings } from '../../redux/slices/bookingSlice';
import * as vendorsApi from '../../api/vendors';
import { colors, spacing, typography, radius } from '../../config/theme';
import { formatPKR } from '../../utils/formatters';

export default function VendorDashboardScreen({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const profile = useSelector(selectVendorProfile);
  const nearbyJobs = useSelector(selectNearbyJobs);
  const activeBookings = useSelector(selectBookings);

  useFocusEffect(useCallback(() => {
    dispatch(fetchMyVendorProfile());
    dispatch(fetchNearbyJobs({ limit: 3 }));
    dispatch(fetchBookings({ group: 'active', limit: 3 }));
  }, [dispatch]));

  const toggleOnline = async (value) => { dispatch(setOnlineLocal(value)); await vendorsApi.setAvailability(value); };

  return (
    <ScreenContainer>
      <View style={styles.topRow}>
        <Text style={typography.h1}>Good day, {user?.fullName?.split(' ')[0]}</Text>
        <View style={styles.onlineToggle}>
          <Text style={typography.caption}>{profile?.isOnline ? 'Online' : 'Offline'}</Text>
          <Switch value={Boolean(profile?.isOnline)} onValueChange={toggleOnline} trackColor={{ true: colors.primary }} />
        </View>
      </View>

      <View style={styles.statsGrid}>
        <StatCard label="Pending requests" value={nearbyJobs.length} />
        <StatCard label="Active jobs" value={activeBookings.length} />
        <StatCard label="Completed jobs" value={profile?.completedJobs} />
        <StatCard label="Rating" value={profile?.rating?.average ? profile.rating.average.toFixed(1) : '—'} />
      </View>

      <Text style={[typography.h3, styles.sectionTitle]}>New requests</Text>
      {nearbyJobs.length === 0 ? <Text style={typography.bodyMuted}>No new requests near you right now.</Text> : nearbyJobs.map((j) => (
        <Card key={j.id} style={styles.jobCard} onPress={() => navigation.navigate('JobRequestDetail', { id: j.id })}>
          <Text style={typography.h3}>{j.title}</Text>
          <Text style={typography.bodyMuted} numberOfLines={1}>{j.description}</Text>
        </Card>
      ))}

      {activeBookings.length > 0 && (
        <>
          <Text style={[typography.h3, styles.sectionTitle]}>Active job</Text>
          {activeBookings.map((b) => <BookingCard key={b.id} booking={b} role="vendor" onPress={() => navigation.navigate('ActiveJob', { id: b.id })} />)}
        </>
      )}
    </ScreenContainer>
  );
}
function StatCard({ label, value }) {
  return <Card style={styles.stat}><Text style={styles.statValue}>{value ?? '—'}</Text><Text style={typography.caption}>{label}</Text></Card>;
}
const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  onlineToggle: { alignItems: 'center' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.lg },
  stat: { width: '47%', alignItems: 'center', paddingVertical: spacing.lg },
  statValue: { fontSize: 24, fontWeight: '800', color: colors.primaryDark },
  sectionTitle: { marginTop: spacing.xl, marginBottom: spacing.sm },
  jobCard: { marginBottom: spacing.sm },
});
