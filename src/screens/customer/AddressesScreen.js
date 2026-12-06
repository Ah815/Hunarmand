import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Platform } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Geolocation from 'react-native-geolocation-service';
import { request, check, PERMISSIONS, RESULTS } from 'react-native-permissions';
import Icon from 'react-native-vector-icons/Feather';
import ScreenContainer from '../../components/ScreenContainer';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import * as miscApi from '../../api/misc';
import { colors, spacing, typography } from '../../config/theme';

export default function AddressesScreen() {
  const [items, setItems] = useState([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ label: 'Home', addressLine: '', city: '', area: '' });
  const [location, setLocationState] = useState(null);
  const [error, setError] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null);

  const load = useCallback(() => { miscApi.listAddresses().then(setItems); }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const useCurrentLocation = async () => {
    const perm = Platform.OS === 'ios' ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
    if ((await check(perm)) !== RESULTS.GRANTED) await request(perm);
    Geolocation.getCurrentPosition((pos) => setLocationState({ lat: pos.coords.latitude, lng: pos.coords.longitude }), () => setError('Could not get your location.'), { enableHighAccuracy: true });
  };
  const save = async () => {
    if (!form.addressLine || !form.city || !location) { setError('Fill in the address, city, and set a location.'); return; }
    setError(null);
    await miscApi.createAddress({ ...form, ...location, isDefault: items.length === 0 });
    setForm({ label: 'Home', addressLine: '', city: '', area: '' }); setLocationState(null); setAdding(false);
    load();
  };

  return (
    <ScreenContainer scroll={false}>
      <FlatList
        data={items} keyExtractor={(a) => a.id} contentContainerStyle={{ paddingBottom: spacing.xl }}
        ListHeaderComponent={adding ? (
          <Card style={styles.form}>
            <Input label="Label" value={form.label} onChangeText={(v) => setForm((f) => ({ ...f, label: v }))} />
            <Input label="Address" value={form.addressLine} onChangeText={(v) => setForm((f) => ({ ...f, addressLine: v }))} />
            <Input label="City" value={form.city} onChangeText={(v) => setForm((f) => ({ ...f, city: v }))} />
            <Input label="Area (optional)" value={form.area} onChangeText={(v) => setForm((f) => ({ ...f, area: v }))} />
            <Button title={location ? 'Location set ✓' : 'Use current location'} variant="outline" onPress={useCurrentLocation} style={{ marginBottom: spacing.sm }} />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <View style={styles.formActions}>
              <Button title="Cancel" variant="ghost" onPress={() => setAdding(false)} fullWidth={false} style={{ flex: 1 }} />
              <Button title="Save address" onPress={save} fullWidth={false} style={{ flex: 1 }} />
            </View>
          </Card>
        ) : <Button title="+ Add address" variant="outline" onPress={() => setAdding(true)} style={{ marginBottom: spacing.md }} />}
        renderItem={({ item }) => (
          <Card style={styles.row}>
            <View style={{ flex: 1 }}>
              <View style={styles.rowTop}><Text style={typography.h3}>{item.label}</Text>{item.isDefault ? <Badge label="Default" tone="success" /> : null}</View>
              <Text style={typography.bodyMuted}>{item.addressLine}, {item.city}</Text>
            </View>
            <Icon name="trash-2" size={18} color={colors.danger} onPress={() => setRemoveTarget(item)} />
          </Card>
        )}
        ListEmptyComponent={!adding ? <EmptyState title="No saved addresses" subtitle="Add one to speed up posting jobs." /> : null}
      />
      <ConfirmDialog
        visible={Boolean(removeTarget)} title="Remove this address?" confirmLabel="Remove" danger
        onCancel={() => setRemoveTarget(null)}
        onConfirm={async () => { await miscApi.deleteAddress(removeTarget.id); setRemoveTarget(null); load(); }}
      />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  form: { marginBottom: spacing.md },
  formActions: { flexDirection: 'row', gap: spacing.sm },
  error: { color: colors.danger, marginBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, gap: spacing.sm },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
