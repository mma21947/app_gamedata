import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { colors } from '../theme/colors';

interface AppButtonProps {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  loading?: boolean;
  style?: ViewStyle;
  disabled?: boolean;
}

export function AppButton({ title, onPress, variant = 'primary', loading, style, disabled }: AppButtonProps) {
  const isDisabled = loading || disabled;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        pressed && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading
        ? <ActivityIndicator color={variant === 'secondary' || variant === 'ghost' ? colors.teal : '#fff'} size="small" />
        : <Text style={[styles.text, variant === 'secondary' && styles.textSecondary, variant === 'ghost' && styles.textGhost]}>{title}</Text>
      }
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.teal },
  secondary: { backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border },
  danger: { backgroundColor: colors.danger },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.teal },
  pressed: { opacity: 0.82 },
  disabled: { opacity: 0.5 },
  text: { color: '#fff', fontWeight: '800', fontSize: 15, letterSpacing: 0.3 },
  textSecondary: { color: colors.textDim },
  textGhost: { color: colors.teal },
});
