import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { colors } from '../theme/colors';

export function AppButton({ title, onPress, variant = 'primary', loading, style }: { title: string; onPress?: () => void; variant?: 'primary' | 'secondary' | 'danger'; loading?: boolean; style?: ViewStyle }) {
  return (
    <Pressable onPress={onPress} disabled={loading} style={[styles.button, styles[variant], style]}>
      {loading ? <ActivityIndicator /> : <Text style={styles.text}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 44, paddingHorizontal: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: colors.teal },
  secondary: { backgroundColor: colors.surface2 },
  danger: { backgroundColor: colors.danger },
  text: { color: colors.text, fontWeight: '800' }
});
