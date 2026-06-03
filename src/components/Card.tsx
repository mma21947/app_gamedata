import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '../theme/colors';

interface CardProps {
  title?: string;
  subtitle?: string;
  right?: React.ReactNode;
  children?: React.ReactNode;
  style?: ViewStyle;
  accent?: string;
}

export function Card({ title, subtitle, right, children, style, accent }: CardProps) {
  return (
    <View style={[styles.card, style]}>
      {!!accent && <View style={[styles.accentBar, { backgroundColor: accent }]} />}
      <View style={accent ? styles.innerPadded : styles.inner}>
        {(title || subtitle || right) && (
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              {!!title && <Text style={styles.title}>{title}</Text>}
              {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            </View>
            {right}
          </View>
        )}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
  },
  accentBar: { height: 3, width: '100%' },
  inner: { padding: 14 },
  innerPadded: { padding: 14 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  title: { color: colors.text, fontSize: 15, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 12, marginTop: 2 },
});
