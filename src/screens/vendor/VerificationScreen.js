import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import { launchCamera } from 'react-native-image-picker';
import ScreenContainer from '../../components/ScreenContainer';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { uploadMedia } from '../../api/uploads';
import * as vendorsApi from '../../api/vendors';
import { colors, spacing, typography, radius } from '../../config/theme';

export default function VerificationScreen({ navigation }) {
  const [cnic, setCnic] = useState('');
  const [front, setFront] = useState(null);
  const [back, setBack] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const capture = async (setter) => {
    const result = await launchCamera({ mediaType: 'photo', quality: 0.9 });
    if (result.didCancel || !result.assets?.[0]) return;
    const asset = result.assets[0];
    const uploaded = await uploadMedia({ uri: asset.uri, fileName: asset.fileName, mimeType: asset.type, purpose: 'CNIC', resourceType: 'image' });
    setter({ id: uploaded.id, uri: asset.uri });
  };

  const onSubmit = async () => {
    if (cnic.replace(/\D/g, '').length !== 13 || !front || !back) { setError('Enter your 13-digit CNIC and capture both sides.'); return; }
    setSubmitting(true); setError(null);
    try { await vendorsApi.submitVerification({ cnic: cnic.replace(/\D/g, ''), frontAssetId: front.id, backAssetId: back.id }); navigation.goBack(); }
    catch (e) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  return (
    <ScreenContainer>
      <Text style={typography.h2}>Verify your identity</Text>
      <Text style={[typography.bodyMuted, styles.subtitle]}>Your CNIC is stored securely and only used to verify your identity. Only Hunarmand's verification team can view it.</Text>
      <Input label="CNIC number" placeholder="XXXXX-XXXXXXX-X" keyboardType="number-pad" value={cnic} onChangeText={setCnic} maxLength={15} />
      <CaptureRow label="CNIC front" image={front} onCapture={() => capture(setFront)} />
      <CaptureRow label="CNIC back" image={back} onCapture={() => capture(setBack)} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Submit for review" onPress={onSubmit} loading={submitting} />
    </ScreenContainer>
  );
}
function CaptureRow({ label, image, onCapture }) {
  return (
    <View style={styles.captureRow}>
      <Text style={typography.body}>{label}</Text>
      <Pressable onPress={onCapture} style={styles.captureBox}>
        {image ? <Image source={{ uri: image.uri }} style={StyleSheet.absoluteFill} /> : <Text style={{ color: colors.primary }}>Capture</Text>}
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  subtitle: { marginBottom: spacing.lg },
  captureRow: { marginBottom: spacing.md },
  captureBox: { height: 120, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', marginTop: spacing.xs, overflow: 'hidden' },
  error: { color: colors.danger, marginBottom: spacing.sm },
});
