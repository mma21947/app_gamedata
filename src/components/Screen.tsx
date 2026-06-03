import React from 'react';
import { ScrollView, StyleSheet, View, ViewStyle, ScrollViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';

type Props = {
  children: React.ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  header?: React.ReactNode;
} & Pick<ScrollViewProps, 'refreshControl'>;

export function Screen({ children, scroll = true, style, refreshControl, header }: Props) {
  if (!scroll) {
    return (
      <SafeAreaView style={styles.safe}>
        {header && <View style={styles.headerWrap}>{header}</View>}
        <View style={[styles.flat, style]}>{children}</View>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={styles.safe}>
      {header && <View style={styles.headerWrap}>{header}</View>}
      <ScrollView
        contentContainerStyle={[styles.content, style]}
        showsVerticalScrollIndicator={false}
        refreshControl={refreshControl}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flat: { flex: 1, padding: 16 },
  content: { padding: 16, paddingBottom: 36 },
  headerWrap: { borderBottomWidth: 1, borderBottomColor: colors.border },
});
