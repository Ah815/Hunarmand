import React, { useCallback, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import Card from '../../components/Card';
import LoadingState from '../../components/LoadingState';
import { useApi } from '../../hooks/useApi';
import * as bookingsApi from '../../api/bookings';
import { getSocket } from '../../hooks/useSocket';
import { selectTracking, trackingCleared } from '../../redux/slices/locationSlice';
import { colors, spacing, typography } from '../../config/theme';
import { formatDistance } from '../../utils/formatters';

export default function TrackingScreen({ route }) {
  const { id } = route.params;
  const dispatch = useDispatch();
  const tracking = useSelector(selectTracking);
  const { data, run } = useApi(() => bookingsApi.getTracking(id), [id]);

  useEffect(() => { run(); }, [run]);
  useFocusEffect(useCallback(() => {
    const socket = getSocket();
    socket?.emit('booking:join', { bookingId: id });
    return () => dispatch(trackingCleared());
  }, [id, dispatch]));

  if (!data) return <LoadingState />;
  const vendor = tracking?.bookingId === id ? tracking : data.vendor ? { ...data.vendor } : null;
  const region = { latitude: data.customer.lat, longitude: data.customer.lng, latitudeDelta: 0.03, longitudeDelta: 0.03 };

  return (
    <View style={{ flex: 1 }}>
      <MapView provider={PROVIDER_GOOGLE} style={{ flex: 1 }} initialRegion={region}>
        <Marker coordinate={{ latitude: data.customer.lat, longitude: data.customer.lng }} title="Your location" pinColor={colors.primary} />
        {vendor?.lat ? <Marker coordinate={{ latitude: vendor.lat, longitude: vendor.lng }} title="Vendor" pinColor={colors.accent} /> : null}
      </MapView>
      <Card style={styles.infoCard}>
        <Text style={typography.h3}>{data.status === 'VENDOR_ON_THE_WAY' ? 'Vendor is on the way' : 'Vendor has arrived'}</Text>
        {(vendor?.distanceKm ?? data.distanceKm) != null && (
          <Text style={typography.bodyMuted}>{formatDistance(vendor?.distanceKm ?? data.distanceKm)} away · ETA {vendor?.etaMinutes ?? data.etaMinutes} min</Text>
        )}
      </Card>
    </View>
  );
}
const styles = StyleSheet.create({ infoCard: { position: 'absolute', bottom: spacing.lg, left: spacing.lg, right: spacing.lg } });
