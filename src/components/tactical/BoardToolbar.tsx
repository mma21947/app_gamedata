import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Move, Pencil, ArrowRight, Eraser, Trash2, RotateCcw, Save } from 'lucide-react-native';
import { BoardMode } from '../../types/tactical';
import { colors } from '../../theme/colors';

interface Props {
  mode: BoardMode;
  onModeChange: (m: BoardMode) => void;
  onClear: () => void;
  onReset: () => void;
  onSave: () => void;
  bottomInset?: number;
}

const TOOLS: { mode?: BoardMode; icon: any; label: string; action?: string; danger?: boolean; accent?: boolean }[] = [
  { mode: 'move',  icon: Move,        label: 'Mover' },
  { mode: 'draw',  icon: Pencil,      label: 'Caneta' },
  { mode: 'arrow', icon: ArrowRight,  label: 'Seta' },
  { mode: 'erase', icon: Eraser,      label: 'Borracha' },
  { action: 'clear',  icon: Trash2,    label: 'Limpar',  danger: true },
  { action: 'reset',  icon: RotateCcw, label: 'Resetar' },
  { action: 'save',   icon: Save,      label: 'Salvar',  accent: true },
];

export function BoardToolbar({ mode, onModeChange, onClear, onReset, onSave, bottomInset = 0 }: Props) {
  function handlePress(tool: typeof TOOLS[0]) {
    if (tool.mode) onModeChange(tool.mode);
    else if (tool.action === 'clear') onClear();
    else if (tool.action === 'reset') onReset();
    else if (tool.action === 'save') onSave();
  }

  return (
    <View style={[styles.wrapper, { paddingBottom: Math.max(bottomInset, 8) }]}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        bounces={false}
      >
        {TOOLS.map((tool, i) => {
          const active = tool.mode && tool.mode === mode;
          const Icon = tool.icon;
          const iconColor = active
            ? colors.teal
            : tool.danger
            ? colors.danger
            : tool.accent
            ? colors.tealLight
            : colors.textDim;
          return (
            <Pressable
              key={i}
              onPress={() => handlePress(tool)}
              style={({ pressed }) => [
                styles.btn,
                active && styles.btnActive,
                tool.danger && styles.btnDanger,
                tool.accent && styles.btnAccent,
                pressed && styles.btnPressed,
              ]}
            >
              <Icon size={20} color={iconColor} />
              <Text style={[
                styles.label,
                active && styles.labelActive,
                tool.danger && styles.labelDanger,
                tool.accent && styles.labelAccent,
              ]}>
                {tool.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  row: {
    paddingHorizontal: 12,
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface2,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
    minWidth: 58,
  },
  btnActive: {
    borderColor: colors.teal,
    backgroundColor: colors.teal + '22',
  },
  btnDanger: {
    borderColor: colors.danger + '55',
  },
  btnAccent: {
    borderColor: colors.teal + '88',
    backgroundColor: colors.teal + '18',
  },
  btnPressed: {
    opacity: 0.7,
  },
  label: {
    fontSize: 10,
    color: colors.muted,
    fontWeight: '600',
  },
  labelActive: { color: colors.teal },
  labelDanger: { color: colors.danger },
  labelAccent: { color: colors.tealLight },
});
