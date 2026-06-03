import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Edit3, Eye } from 'lucide-react-native';
import { colors } from '../theme/colors';

export function ActionPill({ label = 'Editar', onPress, type = 'edit' }: { label?: string; onPress?: () => void; type?: 'edit' | 'view' }) {
  const Icon = type === 'view' ? Eye : Edit3;
  return <Pressable onPress={onPress} style={styles.pill}><Icon size={14} color={colors.text}/><Text style={styles.text}>{label}</Text></Pressable>;
}
const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.surface2, borderRadius: 9, paddingHorizontal: 10, minHeight: 34 },
  text: { color: colors.text, fontWeight: '800', fontSize: 12 }
});
