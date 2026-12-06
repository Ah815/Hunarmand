import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/Feather';
import ScreenContainer from '../../components/ScreenContainer';
import Card from '../../components/Card';
import { colors, spacing, typography, radius } from '../../config/theme';
import { selectUser, logoutThunk } from '../../redux/slices/authSlice';
import { initials } from '../../utils/formatters';

export default function ProfileScreen({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const isVendor = user?.role === 'vendor';

  const rows = isVendor
    ? [
        ['Edit profile', 'edit-2', () => navigation.navigate('VendorProfileEdit')],
        ['My services', 'list', () => navigation.navigate('Services')],
        ['Portfolio', 'image', () => navigation.navigate('Portfolio')],
        ['Payout account', 'credit-card', () => navigation.navigate('PayoutAccount')],
        ['My disputes', 'alert-circle', () => navigation.navigate('MyDisputes')],
        ['Notifications', 'bell', () => navigation.navigate('Notifications')],
        ['Settings', 'settings', () => navigation.navigate('Settings')],
        ['Help & support', 'help-circle', () => navigation.navigate('HelpSupport')],
      ]
    : [
        ['My addresses', 'map-pin', () => navigation.navigate('Addresses')],
        ['Payment history', 'credit-card', () => navigation.navigate('PaymentHistory')],
        ['My disputes', 'alert-circle', () => navigation.navigate('MyDisputes')],
        ['Notifications', 'bell', () => navigation.navigate('Notifications')],
        ['Settings', 'settings', () => navigation.navigate('Settings')],
        ['Help & support', 'help-circle', () => navigation.navigate('HelpSupport')],
      ];

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View style={[styles.avatar]}><Text style={styles.avatarText}>{initials(user?.fullName)}</Text></View>
        <Text style={typography.h2}>{user?.fullName}</Text>
        <Text style={typography.bodyMuted}>{user?.phone}</Text>
      </View>
      <Card padded={false} style={styles.menu}>
        {rows.map(([label, icon, onPress], i) => (
          <Pressable key={label} onPress={onPress} style={[styles.row, i < rows.length - 1 && styles.rowBorder]}>
            <Icon name={icon} size={18} color={colors.primary} />
            <Text style={[typography.body, { flex: 1 }]}>{label}</Text>
            <Icon name="chevron-right" size={18} color={colors.textMuted} />
          </Pressable>
        ))}
      </Card>
      <Pressable onPress={() => dispatch(logoutThunk())} style={styles.logout}>
        <Text style={styles.logoutText}>Log out</Text>
      </Pressable>
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  header: { alignItems: 'center', marginBottom: spacing.xl },
  avatar: { width: 72, height: 72, borderRadius: radius.pill, backgroundColor: colors.light, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  avatarText: { color: colors.primaryDark, fontWeight: '700', fontSize: 22 },
  menu: { marginBottom: spacing.xl },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  logout: { alignItems: 'center', padding: spacing.md },
  logoutText: { color: colors.danger, fontWeight: '700' },
});
