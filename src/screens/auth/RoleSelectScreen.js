import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import ScreenContainer from '../../components/ScreenContainer';
import Button from '../../components/Button';
import { colors, spacing, typography } from '../../config/theme';

export default function RoleSelectScreen({ navigation }) {
  return (
    <ScreenContainer scroll={false} style={styles.wrap}>
      <View style={styles.hero}>
        <Text style={styles.logo}>Hunarmand</Text>
        <Text style={typography.bodyMuted}>Find trusted, verified professionals near you — or get hired for what you do best.</Text>
      </View>
      <View style={styles.actions}>
        <Button title="I need a service" onPress={() => navigation.navigate('RegisterCustomer')} />
        <Button title="I'm a skilled professional" variant="outline" onPress={() => navigation.navigate('RegisterVendor')} />
        <Button title="I already have an account" variant="ghost" onPress={() => navigation.navigate('Login')} />
      </View>
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  wrap: { justifyContent: 'space-between' },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg },
  logo: { fontSize: 36, fontWeight: '800', color: colors.primaryDark },
  actions: { gap: spacing.md, paddingBottom: spacing.lg },
});
