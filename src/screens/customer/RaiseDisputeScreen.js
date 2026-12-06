import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import ScreenContainer from '../../components/ScreenContainer';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import * as miscApi from '../../api/misc';
import { uploadMedia } from '../../api/uploads';
import { DISPUTE_REASONS } from '../../config/constants';
import { colors, spacing, typography, radius } from '../../config/theme';

export default function RaiseDisputeScreen({ route, navigation }) {
  const { bookingId } = route.params;
  const [reason, setReason] = useState(null);
  const [description, setDescription] = useState('');
  const [media, setMedia] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const pickEvidence = async () => {
    const result = await launchImageLibrary({ mediaType: 'mixed', selectionLimit: 6, quality: 0.8 });
    if (result.didCancel || !result.assets) return;
    for (const asset of result.assets) {
      const uploaded = await uploadMedia({ uri: asset.uri, fileName: asset.fileName, mimeType: asset.type, purpose: 'DISPUTE', resourceType: asset.type?.startsWith('video') ? 'video' : 'image' });
      setMedia((m) => [...m, uploaded]);
    }
  };

  const onSubmit = async () => {
    if (!reason || description.length < 10) { setError('Choose a reason and describe what happened (at least 10 characters).'); return; }
    setSubmitting(true); setError(null);
    try {
      await miscApi.openDispute({ bookingId, reason, description, evidenceAssetIds: media.map((m) => m.id) });
      navigation.popToTop();
    } catch (e) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  return (
    <ScreenContainer>
      <Text style={typography.h2}>What went wrong?</Text>
      <View style={styles.reasons}>
        {DISPUTE_REASONS.map((r) => (
          <Pressable key={r.id} onPress={() => setReason(r.id)}><Badge label={r.label} tone={reason === r.id ? 'danger' : 'neutral'} /></Pressable>
        ))}
      </View>
      <Input label="Describe the issue" multiline numberOfLines={5} value={description} onChangeText={setDescription} style={{ height: 110 }} />
      <View style={styles.mediaRow}>
        {media.map((m) => <Image key={m.id} source={{ uri: m.thumbnailUrl || m.url }} style={styles.thumb} />)}
        <Pressable style={styles.addBtn} onPress={pickEvidence}><Text style={{ color: colors.primary, fontSize: 24 }}>+</Text></Pressable>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Submit dispute" variant="danger" onPress={onSubmit} loading={submitting} />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  reasons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginVertical: spacing.md },
  mediaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  thumb: { width: 70, height: 70, borderRadius: radius.md },
  addBtn: { width: 70, height: 70, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  error: { color: colors.danger, marginBottom: spacing.sm },
});
