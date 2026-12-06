import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import Geolocation from 'react-native-geolocation-service';
import ScreenContainer from '../../components/ScreenContainer';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { uploadMedia } from '../../api/uploads';
import * as bookingsApi from '../../api/bookings';
import { colors, spacing, typography, radius } from '../../config/theme';

function MediaPicker({ label, items, onAdd }) {
  const pick = async () => {
    const result = await launchCamera({ mediaType: 'photo', quality: 0.8 });
    if (result.didCancel || !result.assets?.[0]) return;
    onAdd(result.assets[0]);
  };
  return (
    <View style={styles.section}>
      <Text style={typography.h3}>{label}</Text>
      <View style={styles.grid}>
        {items.map((m) => <Image key={m.id} source={{ uri: m.thumbnailUrl || m.uri }} style={styles.thumb} />)}
        <Pressable style={styles.addBtn} onPress={pick}><Text style={{ color: colors.primary, fontSize: 22 }}>+</Text></Pressable>
      </View>
    </View>
  );
}

export default function CompletionProofScreen({ route, navigation }) {
  const { id } = route.params;
  const [before, setBefore] = useState([]);
  const [after, setAfter] = useState([]);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const upload = async (asset, setList) => {
    const local = { id: `local-${Date.now()}`, uri: asset.uri, uploading: true };
    setList((l) => [...l, local]);
    const uploaded = await uploadMedia({ uri: asset.uri, fileName: asset.fileName, mimeType: asset.type, purpose: 'PROOF', resourceType: 'image' });
    setList((l) => l.map((x) => (x.id === local.id ? { id: uploaded.id, uri: asset.uri, thumbnailUrl: uploaded.thumbnailUrl } : x)));
  };

  const onSubmit = async () => {
    if (after.length === 0) { setError('Add at least one "after" photo.'); return; }
    setSubmitting(true); setError(null);
    try {
      const position = await new Promise((resolve) => Geolocation.getCurrentPosition((p) => resolve(p), () => resolve(null), { enableHighAccuracy: true, timeout: 10000 }));
      await bookingsApi.submitProof(id, {
        beforeAssetIds: before.map((m) => m.id), afterAssetIds: after.map((m) => m.id), description,
        gps: position ? { lat: position.coords.latitude, lng: position.coords.longitude, accuracyMeters: position.coords.accuracy, mocked: position.mocked } : undefined,
      });
      navigation.popToTop();
    } catch (e) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  return (
    <ScreenContainer>
      <Text style={typography.h2}>Upload completion proof</Text>
      <MediaPicker label="Before (optional)" items={before} onAdd={(a) => upload(a, setBefore)} />
      <MediaPicker label="After" items={after} onAdd={(a) => upload(a, setAfter)} />
      <Input label="Notes for the customer" multiline numberOfLines={3} value={description} onChangeText={setDescription} style={{ height: 80 }} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Submit proof" onPress={onSubmit} loading={submitting} />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  section: { marginBottom: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  thumb: { width: 80, height: 80, borderRadius: radius.md },
  addBtn: { width: 80, height: 80, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  error: { color: colors.danger, marginBottom: spacing.sm },
});
