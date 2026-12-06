import React, { useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Feather';
import ScreenContainer from '../../components/ScreenContainer';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import { selectUser, logoutThunk } from '../../redux/slices/authSlice';
import { me as fetchMe } from '../../api/auth';
import { userUpdated } from '../../redux/slices/authSlice';
import { colors, spacing, typography } from '../../config/theme';
import VendorProfileEditScreen from './VendorProfileEditScreen';
import VerificationScreen from './VerificationScreen';

const Stack = createNativeStackNavigator();

// Shown instead of VendorStack until the vendor's verification is APPROVED. Wraps its own tiny navigator so a
// vendor can still edit their profile / resubmit documents while waiting.
function PendingHome({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const refresh = useCallback(async () => { const fresh = await fetchMe(); dispatch(userUpdated(fresh)); }, [dispatch]);
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const status = user?.verificationStatus;
  const copy = {
    PENDING: !user?.verificationSubmitted ? ['Complete your profile', 'Finish your profile and submit your documents to start receiving jobs.'] : ['Documents submitted', 'Our team is reviewing your details. This usually takes 1–2 business days.'],
    UNDER_REVIEW: ['Under review', 'Our team is reviewing your documents.'],
    REJECTED: ['Verification not approved', user?.rejectionReason || 'Please review and resubmit your documents.'],
    SUSPENDED: ['Account suspended', 'Contact support for more information.'],
    BLOCKED: ['Account blocked', 'Contact support for more information.'],
  }[status] || ['Get verified', 'Complete your profile to start receiving jobs.'];

  return (
    <ScreenContainer scroll={false} style={styles.center}>
      <Icon name={status === 'REJECTED' ? 'alert-circle' : 'clock'} size={48} color={status === 'REJECTED' ? colors.danger : colors.primary} />
      <Text style={[typography.h2, styles.title]}>{copy[0]}</Text>
      <Text style={[typography.bodyMuted, styles.subtitle]}>{copy[1]}</Text>
      <Badge label={status?.replace('_', ' ') || 'PENDING'} tone={status === 'REJECTED' ? 'danger' : 'accent'} />
      <View style={styles.actions}>
        {(!user?.verificationSubmitted || status === 'REJECTED') && <Button title="Complete profile & verify" onPress={() => navigation.navigate('VendorProfileEdit')} />}
        <Button title="Log out" variant="ghost" onPress={() => dispatch(logoutThunk())} />
      </View>
    </ScreenContainer>
  );
}

export default function VendorPendingScreen() {
  return (
    <NavigationContainer independent>
      <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.white }, headerShadowVisible: false }}>
        <Stack.Screen name="PendingHome" component={PendingHome} options={{ headerShown: false }} />
        <Stack.Screen name="VendorProfileEdit" component={VendorProfileEditScreen} options={{ title: 'Complete your profile' }} />
        <Stack.Screen name="Verification" component={VerificationScreen} options={{ title: 'Verification' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  title: { textAlign: 'center', marginTop: spacing.sm },
  subtitle: { textAlign: 'center', marginBottom: spacing.sm, paddingHorizontal: spacing.lg },
  actions: { width: '100%', gap: spacing.sm, marginTop: spacing.xl, paddingHorizontal: spacing.lg },
});
