import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, Pressable } from 'react-native';
import { colors, radius, spacing, typography } from '../config/theme';

export default function Input({ label, error, secureToggle, style, ...props }) {
  const [hidden, setHidden] = useState(Boolean(props.secureTextEntry));
  return (
    <View style={[styles.wrap, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.field, error && styles.fieldError]}>
        <TextInput
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          {...props}
          secureTextEntry={secureToggle ? hidden : props.secureTextEntry}
        />
        {secureToggle ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={10}>
            <Text style={styles.toggle}>{hidden ? 'Show' : 'Hide'}</Text>
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  label: { ...typography.caption, marginBottom: spacing.xs },
  field: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.white, paddingHorizontal: spacing.md },
  fieldError: { borderColor: colors.danger },
  input: { flex: 1, paddingVertical: 12, ...typography.body },
  toggle: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  error: { color: colors.danger, fontSize: 12, marginTop: spacing.xs },
});
