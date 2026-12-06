import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { colors, radius, spacing, shadow } from '../config/theme';

export default function Card({ children, onPress, style, padded = true }) {
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper onPress={onPress} style={({ pressed }) => [styles.card, padded && styles.padded, onPress && pressed && { opacity: 0.9 }, style]}>
      {children}
    </Wrapper>
  );
}
const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, ...shadow },
  padded: { padding: spacing.md },
});
