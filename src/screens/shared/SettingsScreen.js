import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useDispatch } from 'react-redux';
import ScreenContainer from '../../components/ScreenContainer';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import * as authApi from '../../api/auth';
import { logoutThunk } from '../../redux/slices/authSlice';
import { colors, spacing, typography } from '../../config/theme';

export default function SettingsScreen() {
  const dispatch = useDispatch();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwError, setPwError] = useState(null);
  const [pwSuccess, setPwSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const changePassword = async () => {
    if (newPassword.length < 8) { setPwError('New password needs at least 8 characters.'); return; }
    setSaving(true); setPwError(null); setPwSuccess(false);
    try { await authApi.changePassword({ currentPassword, newPassword }); setPwSuccess(true); setCurrentPassword(''); setNewPassword(''); }
    catch (e) { setPwError(e.message); }
    finally { setSaving(false); }
  };
  const logoutAllDevices = async () => { await authApi.logoutAll(); dispatch(logoutThunk()); };
  const confirmDelete = async () => {
    if (!deletePassword) { setDeleteError('Enter your password to confirm.'); return; }
    setDeleting(true); setDeleteError(null);
    try { await authApi.deleteAccount(deletePassword); dispatch(logoutThunk()); }
    catch (e) { setDeleteError(e.message); }
    finally { setDeleting(false); }
  };

  return (
    <ScreenContainer>
      <Card style={styles.card}>
        <Text style={typography.h3}>Change password</Text>
        <Input label="Current password" secureTextEntry secureToggle value={currentPassword} onChangeText={setCurrentPassword} style={{ marginTop: spacing.sm }} />
        <Input label="New password" secureTextEntry secureToggle value={newPassword} onChangeText={setNewPassword} />
        {pwError ? <Text style={styles.error}>{pwError}</Text> : null}
        {pwSuccess ? <Text style={styles.success}>Password updated.</Text> : null}
        <Button title="Update password" onPress={changePassword} loading={saving} />
      </Card>

      <Card style={styles.card}>
        <Text style={typography.h3}>Sessions</Text>
        <Text style={[typography.bodyMuted, { marginBottom: spacing.sm }]}>Sign out of Hunarmand on every device, including this one.</Text>
        <Button title="Log out everywhere" variant="outline" onPress={logoutAllDevices} />
      </Card>

      <Card style={[styles.card, styles.dangerCard]}>
        <Text style={typography.h3}>Delete account</Text>
        <Text style={[typography.bodyMuted, { marginBottom: spacing.sm }]}>This permanently deactivates your account and cannot be undone.</Text>
        {!confirmingDelete ? (
          <Button title="Delete my account" variant="danger" onPress={() => setConfirmingDelete(true)} />
        ) : (
          <View>
            <Input label="Confirm your password" secureTextEntry secureToggle value={deletePassword} onChangeText={setDeletePassword} />
            {deleteError ? <Text style={styles.error}>{deleteError}</Text> : null}
            <View style={styles.deleteActions}>
              <Button title="Never mind" variant="ghost" onPress={() => { setConfirmingDelete(false); setDeletePassword(''); setDeleteError(null); }} fullWidth={false} style={{ flex: 1 }} />
              <Button title="Confirm delete" variant="danger" loading={deleting} onPress={confirmDelete} fullWidth={false} style={{ flex: 1 }} />
            </View>
          </View>
        )}
      </Card>
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  error: { color: colors.danger, marginBottom: spacing.sm },
  success: { color: colors.success, marginBottom: spacing.sm },
  dangerCard: { borderColor: colors.danger + '55' },
  deleteActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
});
