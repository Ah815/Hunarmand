import React from 'react';
import { Pressable, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { colors, radius, spacing, typography } from '../config/theme';

const VARIANTS = {
  primary: { bg: colors.primary, text: colors.white, border: colors.primary },
  outline: { bg: 'transparent', text: colors.primary, border: colors.primary },
  ghost: { bg: 'transparent', text: colors.primary, border: 'transparent' },
  danger: { bg: colors.danger, text: colors.white, border: colors.danger },
};

export default function Button({ title, onPress, variant = 'primary', loading, disabled, icon, style, fullWidth = true }) {
  const v = VARIANTS[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base, { backgroundColor: v.bg, borderColor: v.border, opacity: disabled ? 0.5 : pressed ? 0.85 : 1, width: fullWidth ? '100%' : undefined }, style,
      ]}
    >
      {loading ? <ActivityIndicator color={v.text} /> : (
        <View style={styles.row}>
          {icon}
          <Text style={[typography.button, { color: v.text }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}
const styles = StyleSheet.create({
  base: { paddingVertical: 14, paddingHorizontal: spacing.lg, borderRadius: radius.md, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
