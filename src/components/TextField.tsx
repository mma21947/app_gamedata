import React from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { colors } from '../theme/colors';

export function TextField({ label, containerStyle, ...props }: TextInputProps & { label?: string; containerStyle?: ViewStyle }) {
  return (
    <View style={[styles.wrap, containerStyle]}>
      {!!label && <Text style={styles.label}>{label}</Text>}
      <TextInput placeholderTextColor={colors.muted} {...props} style={[styles.input, props.style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 12, width: '100%' },
  label: { color: colors.muted, fontWeight: '800', letterSpacing: 0.8, marginBottom: 6, textTransform: 'uppercase', fontSize: 12 },
  input: { backgroundColor: '#091426', borderWidth: 1, borderColor: colors.border, borderRadius: 12, color: colors.text, paddingHorizontal: 14, minHeight: 46, fontWeight: '600' }
});
