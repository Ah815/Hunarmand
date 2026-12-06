import React, { useState } from 'react';
import { Modal as RNModal, View, Text, Pressable, StyleSheet } from 'react-native';
import Input from './Input';
import Button from './Button';
import { colors, radius, spacing, typography } from '../config/theme';

// Simple confirm/cancel dialog, optionally collecting a short reason. Used anywhere the app needs a reason
// before a destructive or hard-to-reverse action (cancelling a booking, etc.) instead of acting immediately.
export default function ConfirmDialog({ visible, title, message, requireReason, confirmLabel = 'Confirm', danger, onCancel, onConfirm }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const close = () => { setReason(''); setError(null); onCancel(); };
  const confirm = async () => {
    if (requireReason && reason.trim().length < 3) { setError('Please tell us why.'); return; }
    setSubmitting(true); setError(null);
    try { await onConfirm(reason); setReason(''); }
    catch (e) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  return (
    <RNModal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <Pressable style={styles.overlay} onPress={close}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <Text style={typography.h3}>{title}</Text>
          {message ? <Text style={[typography.bodyMuted, styles.message]}>{message}</Text> : null}
          {requireReason ? <Input placeholder="Reason" value={reason} onChangeText={setReason} multiline numberOfLines={2} style={{ height: 70 }} /> : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={styles.actions}>
            <Button title="Never mind" variant="ghost" onPress={close} fullWidth={false} style={{ flex: 1 }} />
            <Button title={confirmLabel} variant={danger ? 'danger' : 'primary'} loading={submitting} onPress={confirm} fullWidth={false} style={{ flex: 1 }} />
          </View>
        </Pressable>
      </Pressable>
    </RNModal>
  );
}
const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  card: { width: '100%', maxWidth: 380, backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg },
  message: { marginTop: spacing.xs, marginBottom: spacing.md },
  error: { color: colors.danger, marginTop: spacing.xs },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
});
