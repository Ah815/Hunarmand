import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useDispatch } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import Geolocation from 'react-native-geolocation-service';
import { request, check, PERMISSIONS, RESULTS } from 'react-native-permissions';
import ScreenContainer from '../../components/ScreenContainer';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import { colors, spacing, typography } from '../../config/theme';
import * as vendorsApi from '../../api/vendors';
import { me as fetchMe } from '../../api/auth';
import { userUpdated } from '../../redux/slices/authSlice';

export default function VendorProfileEditScreen({ navigation }) {
  const dispatch = useDispatch();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ categoryId: null, headline: '', bio: '', experienceYears: '', startingPrice: '', radiusKm: '15' });
  const [location, setLocationState] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useFocusEffect(useCallback(() => {
    vendorsApi.listCategories().then(setCategories);
    vendorsApi.getMyVendorProfile().then((p) => {
      setForm({ categoryId: p.category?.id, headline: p.headline || '', bio: p.bio || '', experienceYears: String(p.experienceYears || ''), startingPrice: String(p.startingPrice || ''), radiusKm: String(p.serviceArea?.radiusKm || 15) });
      if (p.location) setLocationState(p.location);
    }).catch(() => {});
  }, []));

  const useCurrentLocation = async () => {
    const perm = Platform.OS === 'ios' ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
    if ((await check(perm)) !== RESULTS.GRANTED) await request(perm);
    Geolocation.getCurrentPosition((pos) => setLocationState({ lat: pos.coords.latitude, lng: pos.coords.longitude }), () => setError('Could not get your location.'), { enableHighAccuracy: true });
  };

  const onSave = async () => {
    if (!form.categoryId || !location) { setError('Choose your profession and set your service location.'); return; }
    setSaving(true); setError(null);
    try {
      await vendorsApi.saveVendorProfile({
        categoryId: form.categoryId, headline: form.headline, bio: form.bio, experienceYears: Number(form.experienceYears) || 0,
        startingPrice: Number(form.startingPrice) || 0, location, serviceArea: { radiusKm: Number(form.radiusKm) || 15, cities: [] },
      });
      const fresh = await fetchMe(); dispatch(userUpdated(fresh));
      navigation.navigate('Verification');
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <ScreenContainer>
      <Text style={typography.h2}>Your profession</Text>
      <View style={styles.catRow}>
        {categories.map((c) => <BadgePress key={c.id} label={c.name} active={form.categoryId === c.id} onPress={() => setForm((f) => ({ ...f, categoryId: c.id }))} />)}
      </View>
      <Input label="Headline" placeholder="e.g. Certified electrician, 10 yrs" value={form.headline} onChangeText={(v) => setForm((f) => ({ ...f, headline: v }))} />
      <Input label="About you" multiline numberOfLines={4} value={form.bio} onChangeText={(v) => setForm((f) => ({ ...f, bio: v }))} style={{ height: 100 }} />
      <Input label="Years of experience" keyboardType="number-pad" value={form.experienceYears} onChangeText={(v) => setForm((f) => ({ ...f, experienceYears: v }))} />
      <Input label="Starting price (Rs.)" keyboardType="number-pad" value={form.startingPrice} onChangeText={(v) => setForm((f) => ({ ...f, startingPrice: v }))} />
      <Input label="Service radius (km)" keyboardType="number-pad" value={form.radiusKm} onChangeText={(v) => setForm((f) => ({ ...f, radiusKm: v }))} />
      <Button title={location ? 'Location set ✓' : 'Set service location'} variant="outline" onPress={useCurrentLocation} style={{ marginBottom: spacing.md }} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Save & continue" onPress={onSave} loading={saving} />
    </ScreenContainer>
  );
}
function BadgePress({ label, active, onPress }) { const P = require('react-native').Pressable; return <P onPress={onPress}><Badge label={label} tone={active ? 'success' : 'neutral'} /></P>; }
const styles = StyleSheet.create({ catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginVertical: spacing.md }, error: { color: colors.danger, marginBottom: spacing.sm } });
