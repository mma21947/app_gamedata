import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import { colors } from '../theme/colors';

export function HeaderActions({ title, subtitle, actionLabel, onAction }: { title: string; subtitle?: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={styles.wrap}>
      <View style={{ flex: 1 }}>
        <Text style={styles.h1}>{title}</Text>
        {!!subtitle && <Text style={styles.p}>{subtitle}</Text>}
      </View>
      {!!actionLabel && <Pressable style={styles.button} onPress={onAction}><Plus color="#fff" size={16}/><Text style={styles.buttonText}>{actionLabel}</Text></Pressable>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  h1: { color: colors.text, fontSize: 26, fontWeight: '900' },
  p: { color: colors.muted, marginTop: 2 },
  button: { flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: colors.teal, paddingHorizontal: 12, minHeight: 38, borderRadius: 10 },
  buttonText: { color: colors.text, fontWeight: '900', fontSize: 12 }
});
