import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Pressable, Platform } from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import Geolocation from 'react-native-geolocation-service';
import { request, check, PERMISSIONS, RESULTS } from 'react-native-permissions';
import Icon from 'react-native-vector-icons/Feather';
import ScreenContainer from '../../components/ScreenContainer';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { colors, spacing, typography, radius } from '../../config/theme';
import { uploadMedia } from '../../api/uploads';
import * as jobsApi from '../../api/jobs';
import * as vendorsApi from '../../api/vendors';

// Multi-step: category (if not pre-set) -> title/description -> photos/video -> date/time -> location -> budget -> review
const STEPS = ['category', 'details', 'media', 'schedule', 'location', 'review'];

export default function CreateJobScreen({ route, navigation }) {
  const { targetVendorId, categoryId: initialCategoryId, serviceId } = route.params || {};
  const [stepIndex, setStepIndex] = useState(initialCategoryId ? 1 : 0);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ categoryId: initialCategoryId, title: '', description: '', budget: '', preferredDate: new Date(), preferredTimeStart: '', preferredTimeEnd: '' });
  const [media, setMedia] = useState([]); // { uploading, asset }
  const [location, setLocationState] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  React.useEffect(() => { vendorsApi.listCategories().then(setCategories); }, []);
  const step = STEPS[stepIndex];
  const next = () => setStepIndex((i) => Math.min(i + 1, STEPS.length - 1));
  const back = () => (stepIndex === 0 ? navigation.goBack() : setStepIndex((i) => i - 1));

  const pickMedia = async (fromCamera) => {
    const perm = Platform.OS === 'ios' ? PERMISSIONS.IOS.CAMERA : PERMISSIONS.ANDROID.CAMERA;
    if (fromCamera && (await check(perm)) !== RESULTS.GRANTED) await request(perm);
    const result = await (fromCamera ? launchCamera : launchImageLibrary)({ mediaType: 'mixed', selectionLimit: fromCamera ? 1 : 5, quality: 0.8 });
    if (result.didCancel || !result.assets) return;
    for (const asset of result.assets) {
      const isVideo = asset.type?.startsWith('video');
      if (isVideo && media.some((m) => m.resourceType === 'video')) continue;
      const local = { id: `local-${Date.now()}-${Math.random()}`, uploading: true, uri: asset.uri, resourceType: isVideo ? 'video' : 'image' };
      setMedia((m) => [...m, local]);
      try {
        const uploaded = await uploadMedia({ uri: asset.uri, fileName: asset.fileName, mimeType: asset.type, purpose: 'JOB', resourceType: local.resourceType });
        setMedia((m) => m.map((x) => (x.id === local.id ? { ...x, uploading: false, id: uploaded.id, url: uploaded.url, thumbnailUrl: uploaded.thumbnailUrl } : x)));
      } catch (e) { setMedia((m) => m.filter((x) => x.id !== local.id)); setError('One file failed to upload. Please try again.'); }
    }
  };

  const useCurrentLocation = async () => {
    const perm = Platform.OS === 'ios' ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
    if ((await check(perm)) !== RESULTS.GRANTED) { const r = await request(perm); if (r !== RESULTS.GRANTED) { setError('Location permission is needed to set the job address.'); return; } }
    Geolocation.getCurrentPosition(
      (pos) => setLocationState((l) => ({ ...l, lat: pos.coords.latitude, lng: pos.coords.longitude })),
      () => setError('Could not get your location. Enter the address manually.'),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };

  const submit = async () => {
    setSubmitting(true); setError(null);
    try {
      const job = await jobsApi.createJob({
        categoryId: form.categoryId, serviceId, targetVendorId, title: form.title, description: form.description,
        mediaAssetIds: media.filter((m) => !m.uploading).map((m) => m.id),
        preferredDate: form.preferredDate.toISOString(), preferredTimeStart: form.preferredTimeStart || undefined, preferredTimeEnd: form.preferredTimeEnd || undefined,
        budget: form.budget ? Number(form.budget) : undefined,
        location: { lat: location.lat, lng: location.lng, address: location.address, city: location.city },
      });
      navigation.replace('JobDetails', { id: job.id });
    } catch (e) { setError(e.message || 'Could not post the job'); }
    finally { setSubmitting(false); }
  };

  return (
    <ScreenContainer>
      <StepProgress current={stepIndex} total={STEPS.length} />
      {step === 'category' && (
        <StepBlock title="What service do you need?">
          <View style={styles.catGrid}>
            {categories.map((c) => (
              <Pressable key={c.id} style={[styles.catCard, form.categoryId === c.id && styles.catCardActive]} onPress={() => setForm((f) => ({ ...f, categoryId: c.id }))}>
                <Icon name="tool" size={18} color={form.categoryId === c.id ? colors.white : colors.primaryDark} />
                <Text style={[styles.catCardText, form.categoryId === c.id && { color: colors.white }]}>{c.name}</Text>
              </Pressable>
            ))}
          </View>
        </StepBlock>
      )}
      {step === 'details' && (
        <StepBlock title="Describe the job">
          <Input label="Title" placeholder="e.g. Bathroom pipe leakage" value={form.title} onChangeText={(v) => setForm((f) => ({ ...f, title: v }))} />
          <Input label="Description" placeholder="Explain what needs to be done" multiline numberOfLines={5} value={form.description} onChangeText={(v) => setForm((f) => ({ ...f, description: v }))} style={{ height: 110 }} />
        </StepBlock>
      )}
      {step === 'media' && (
        <StepBlock title="Add photos or a video" subtitle="Helps vendors quote accurately (optional)">
          <View style={styles.mediaGrid}>
            {media.map((m) => (
              <View key={m.id} style={styles.mediaThumb}>
                <Image source={{ uri: m.thumbnailUrl || m.uri }} style={StyleSheet.absoluteFill} />
                {m.uploading ? <View style={styles.mediaOverlay}><Text style={styles.mediaOverlayText}>Uploading…</Text></View> : null}
              </View>
            ))}
            <Pressable style={styles.addMediaBtn} onPress={() => pickMedia(false)}><Icon name="image" size={22} color={colors.primary} /><Text style={styles.addMediaText}>Gallery</Text></Pressable>
            <Pressable style={styles.addMediaBtn} onPress={() => pickMedia(true)}><Icon name="camera" size={22} color={colors.primary} /><Text style={styles.addMediaText}>Camera</Text></Pressable>
          </View>
        </StepBlock>
      )}
      {step === 'schedule' && (
        <StepBlock title="When do you need this done?">
          <Input label="Preferred time (e.g. Afternoon, or 4 PM)" placeholder="4:00 PM" onChangeText={(v) => setForm((f) => ({ ...f, preferredTimeStart: v }))} />
          <Input label="Budget (optional)" placeholder="Rs. 3,000" keyboardType="number-pad" value={form.budget} onChangeText={(v) => setForm((f) => ({ ...f, budget: v.replace(/\D/g, '') }))} />
        </StepBlock>
      )}
      {step === 'location' && (
        <StepBlock title="Where is this job?">
          <Button title="Use current location" variant="outline" onPress={useCurrentLocation} />
          <Input label="Full address" placeholder="House #, street, area" style={{ marginTop: spacing.md }} onChangeText={(v) => setLocationState((l) => ({ ...(l || {}), address: v }))} />
          <Input label="City" onChangeText={(v) => setLocationState((l) => ({ ...(l || {}), city: v }))} />
          {location?.lat ? <Text style={typography.caption}>Location captured ✓</Text> : null}
        </StepBlock>
      )}
      {step === 'review' && (
        <StepBlock title="Review your request">
          <Text style={typography.h3}>{form.title}</Text>
          <Text style={typography.bodyMuted}>{form.description}</Text>
          <Text style={[typography.caption, { marginTop: spacing.sm }]}>{media.length} file(s) attached</Text>
          <Text style={typography.caption}>{location?.address}, {location?.city}</Text>
        </StepBlock>
      )}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.nav}>
        <Button title="Back" variant="ghost" onPress={back} fullWidth={false} style={{ flex: 1 }} />
        {step === 'review' ? (
          <Button title="Post job" onPress={submit} loading={submitting} fullWidth={false} style={{ flex: 2 }} disabled={!location?.lat && !location?.address} />
        ) : (
          <Button title="Next" onPress={next} fullWidth={false} style={{ flex: 2 }} disabled={step === 'category' && !form.categoryId} />
        )}
      </View>
    </ScreenContainer>
  );
}
function StepProgress({ current, total }) {
  return <View style={styles.progressRow}>{Array.from({ length: total }).map((_, i) => <View key={i} style={[styles.progressDot, i <= current && styles.progressDotActive]} />)}</View>;
}
function StepBlock({ title, subtitle, children }) {
  return <ScrollView style={{ marginBottom: spacing.md }}><Text style={typography.h2}>{title}</Text>{subtitle ? <Text style={[typography.bodyMuted, { marginBottom: spacing.md }]}>{subtitle}</Text> : <View style={{ height: spacing.md }} />}{children}</ScrollView>;
}
const styles = StyleSheet.create({
  progressRow: { flexDirection: 'row', gap: 6, marginBottom: spacing.lg },
  progressDot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border },
  progressDotActive: { backgroundColor: colors.primary },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  catCard: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.pill, borderWidth: 1.5, borderColor: colors.border },
  catCardActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  catCardText: { color: colors.primaryDark, fontWeight: '600' },
  mediaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  mediaThumb: { width: 84, height: 84, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.light },
  mediaOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center' },
  mediaOverlayText: { color: colors.white, fontSize: 11 },
  addMediaBtn: { width: 84, height: 84, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  addMediaText: { fontSize: 11, color: colors.primary, marginTop: 4 },
  error: { color: colors.danger, marginBottom: spacing.sm },
  nav: { flexDirection: 'row', gap: spacing.sm },
});
