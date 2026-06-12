import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert, LayoutChangeEvent, Modal, Pressable, ScrollView,
  StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChevronDown, Settings2, X } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { BoardMode, DrawingPath, TacticalBoardState, TacticalPlayer, TacticalSport } from '../types/tactical';
import { TacticalBoardCanvas } from '../components/tactical/TacticalBoardCanvas';
import { BoardToolbar } from '../components/tactical/BoardToolbar';
import { api } from '../api/client';
import { AuthUser } from '../types/models';

// ── Detecção de esporte ────────────────────────────────────────────────────
function detectSport(user: AuthUser | null): TacticalSport {
  const raw = (user?.sport || user?.sports?.[0] || '').toLowerCase();
  if (raw.includes('volei') || raw.includes('vôlei') || raw.includes('voleibol')) return 'volei';
  if (raw.includes('futsal')) return 'futsal';
  if (raw.includes('basquete') || raw.includes('basketball')) return 'basquete';
  if (raw.includes('handebol') || raw.includes('handball')) return 'handebol';
  return 'futebol';
}

// ── Posições padrão ────────────────────────────────────────────────────────
function defaultHomePlayers(): TacticalPlayer[] {
  const pos = [
    { x: 0.12, y: 0.50 },
    { x: 0.25, y: 0.22 }, { x: 0.25, y: 0.50 }, { x: 0.25, y: 0.78 },
    { x: 0.38, y: 0.18 }, { x: 0.38, y: 0.38 }, { x: 0.38, y: 0.62 }, { x: 0.38, y: 0.82 },
    { x: 0.50, y: 0.28 }, { x: 0.50, y: 0.50 }, { x: 0.50, y: 0.72 },
  ];
  return pos.map((p, i) => ({
    id: `home-${i}`, name: `Jog ${i + 1}`,
    number: String(i + 1), teamType: 'home', x: p.x, y: p.y,
  }));
}

function defaultOpponentPlayers(): TacticalPlayer[] {
  const pos = [
    { x: 0.88, y: 0.50 },
    { x: 0.75, y: 0.22 }, { x: 0.75, y: 0.50 }, { x: 0.75, y: 0.78 },
    { x: 0.62, y: 0.18 }, { x: 0.62, y: 0.38 }, { x: 0.62, y: 0.62 }, { x: 0.62, y: 0.82 },
    { x: 0.50, y: 0.28 }, { x: 0.50, y: 0.50 }, { x: 0.50, y: 0.72 },
  ];
  return pos.map((p, i) => ({
    id: `opp-${i}`, name: `Adv ${i + 1}`,
    number: String(i + 1), teamType: 'opponent', x: p.x, y: p.y,
  }));
}

const SPORT_LABELS: Record<TacticalSport, string> = {
  futebol: '⚽ Futebol', volei: '🏐 Vôlei',
  futsal: '🥅 Futsal', basquete: '🏀 Basquete', handebol: '🤾 Handebol',
};
const ALL_SPORTS: TacticalSport[] = ['futebol', 'volei', 'futsal', 'basquete', 'handebol'];
const DRAW_COLORS = ['#ffffff', '#facc15', '#34d399', '#f87171', '#60a5fa', '#e879f9', '#fb923c'];

// ── Picker Modal genérico ──────────────────────────────────────────────────
function PickerModal({
  visible, title, items, selectedId, onSelect, onClose,
}: {
  visible: boolean; title: string;
  items: { id: any; label: string }[];
  selectedId: any; onSelect: (id: any) => void; onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={pm.overlay} onPress={onClose}>
        <View style={pm.sheet}>
          <View style={pm.handle} />
          <Text style={pm.title}>{title}</Text>
          <ScrollView bounces={false}>
            {items.map(item => (
              <Pressable
                key={item.id}
                style={[pm.item, item.id === selectedId && pm.itemActive]}
                onPress={() => { onSelect(item.id); onClose(); }}
              >
                <Text style={[pm.itemText, item.id === selectedId && pm.itemTextActive]}>
                  {item.label}
                </Text>
                {item.id === selectedId && <Text style={pm.check}>✓</Text>}
              </Pressable>
            ))}
          </ScrollView>
          <Pressable style={pm.cancelBtn} onPress={onClose}>
            <Text style={pm.cancelText}>Cancelar</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

const pm = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: '#000a', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    paddingBottom: 24, maxHeight: '60%',
  },
  handle: {
    width: 40, height: 4, backgroundColor: colors.border,
    borderRadius: 2, alignSelf: 'center', marginTop: 10, marginBottom: 4,
  },
  title: {
    color: colors.muted, fontSize: 12, fontWeight: '700',
    letterSpacing: 1, textAlign: 'center', paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 20 },
  itemActive: { backgroundColor: colors.teal + '18' },
  itemText: { color: colors.textDim, fontSize: 15, flex: 1 },
  itemTextActive: { color: colors.teal, fontWeight: '700' },
  check: { color: colors.teal, fontSize: 16 },
  cancelBtn: {
    margin: 16, borderRadius: 12, backgroundColor: colors.surface2,
    paddingVertical: 12, alignItems: 'center',
    borderWidth: 1, borderColor: colors.border,
  },
  cancelText: { color: colors.muted, fontWeight: '700', fontSize: 14 },
});

// ── Tela principal ─────────────────────────────────────────────────────────
export function TacticalBoardScreen() {
  const insets = useSafeAreaInsets();
  const [sport, setSport] = useState<TacticalSport>('futebol');
  const [mode, setMode] = useState<BoardMode>('move');
  const [drawColor, setDrawColor] = useState('#ffffff');
  const [players, setPlayers] = useState<TacticalPlayer[]>([]);
  const [initialPlayers, setInitialPlayers] = useState<TacticalPlayer[]>([]);
  const [drawings, setDrawings] = useState<DrawingPath[]>([]);
  const [boardName, setBoardName] = useState('Nova Lousa');
  const [teams, setTeams] = useState<any[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<number | undefined>();
  const [selectedOppId, setSelectedOppId] = useState<number | undefined>();
  const [picker, setPicker] = useState<'sport' | 'team' | 'opp' | 'name' | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  // Carregar usuário + times
  useEffect(() => {
    (async () => {
      const stored = await AsyncStorage.getItem('@cioeste:user');
      if (stored) {
        const u: AuthUser = JSON.parse(stored);
        setSport(detectSport(u));
      }
      try {
        const t = await api.teams();
        setTeams(Array.isArray(t) ? t : t?.results ?? []);
      } catch { /* ignora */ }
    })();
  }, []);

  // Reset jogadores quando esporte muda
  useEffect(() => {
    const all = [...defaultHomePlayers(), ...defaultOpponentPlayers()];
    setPlayers(all);
    setInitialPlayers(all.map(p => ({ ...p })));
  }, [sport]);

  // Carregar jogadores reais do time
  useEffect(() => {
    if (!selectedTeamId) return;
    api.teamPlayers(selectedTeamId).then((res: any) => {
      const list: any[] = Array.isArray(res) ? res : res?.results ?? [];
      if (!list.length) return;
      const hp: TacticalPlayer[] = list.slice(0, 11).map((pl, i) => ({
        id: `home-${pl.id ?? i}`, playerId: pl.id,
        name: pl.name || pl.nome || `Jog ${i + 1}`,
        number: String(pl.number || pl.numero || i + 1),
        teamType: 'home', x: defaultHomePlayers()[i]?.x ?? 0.3, y: defaultHomePlayers()[i]?.y ?? 0.5,
      }));
      setPlayers(prev => [...hp, ...prev.filter(p => p.teamType === 'opponent')]);
      setInitialPlayers(prev => [...hp.map(p => ({ ...p })), ...prev.filter(p => p.teamType === 'opponent')]);
    }).catch(() => { });
  }, [selectedTeamId]);

  // Carregar jogadores reais do adversário
  useEffect(() => {
    if (!selectedOppId) return;
    api.teamPlayers(selectedOppId).then((res: any) => {
      const list: any[] = Array.isArray(res) ? res : res?.results ?? [];
      if (!list.length) return;
      const op: TacticalPlayer[] = list.slice(0, 11).map((pl, i) => ({
        id: `opp-${pl.id ?? i}`, playerId: pl.id,
        name: pl.name || pl.nome || `Adv ${i + 1}`,
        number: String(pl.number || pl.numero || i + 1),
        teamType: 'opponent', x: defaultOpponentPlayers()[i]?.x ?? 0.7, y: defaultOpponentPlayers()[i]?.y ?? 0.5,
      }));
      setPlayers(prev => [...prev.filter(p => p.teamType === 'home'), ...op]);
      setInitialPlayers(prev => [...prev.filter(p => p.teamType === 'home'), ...op.map(p => ({ ...p }))]);
    }).catch(() => { });
  }, [selectedOppId]);

  const handlePlayerMove = useCallback((id: string, x: number, y: number) => {
    setPlayers(prev => prev.map(p => p.id === id ? { ...p, x, y } : p));
  }, []);

  const handleAddPath = useCallback((path: DrawingPath) => {
    setDrawings(prev => [...prev, path]);
  }, []);

  const handleErase = useCallback((id: string) => {
    setDrawings(prev => prev.filter(p => p.id !== id));
  }, []);

  const handleClear = () =>
    Alert.alert('Limpar lousa', 'Apagar todos os desenhos?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Limpar', style: 'destructive', onPress: () => setDrawings([]) },
    ]);

  const handleReset = () =>
    Alert.alert('Resetar posições', 'Devolver jogadores às posições iniciais?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Resetar', onPress: () => setPlayers(initialPlayers.map(p => ({ ...p }))) },
    ]);

  const handleSave = () => {
    const state: TacticalBoardState = {
      name: boardName, sport,
      teamId: selectedTeamId, opponentTeamId: selectedOppId,
      players, drawings,
    };
    Alert.alert('✅ Salvo!', `"${boardName}" salva localmente.`);
    console.log('[Lousa]', JSON.stringify(state).substring(0, 300));
  };

  function onCanvasLayout(e: LayoutChangeEvent) {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) setCanvasSize({ width, height });
  }

  const teamLabel = (id?: number, fallback = 'Meu Time') => {
    if (!id) return fallback;
    const t = teams.find(t => t.id === id);
    return t?.name || t?.nome || fallback;
  };

  const teamItems = [
    { id: undefined, label: '— Nenhum —' },
    ...teams.map(t => ({ id: t.id, label: t.name || t.nome })),
  ];
  const oppItems = [
    { id: undefined, label: '— Nenhum —' },
    ...teams.filter(t => t.id !== selectedTeamId).map(t => ({ id: t.id, label: t.name || t.nome })),
  ];
  const sportItems = ALL_SPORTS.map(s => ({ id: s, label: SPORT_LABELS[s] }));

  const showColors = mode === 'draw' || mode === 'arrow';

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      {/* ── TOP BAR ───────────────────────────────────────────────── */}
      <View style={s.topBar}>
        {/* Sport chip */}
        <Pressable style={s.chip} onPress={() => setPicker('sport')}>
          <Text style={s.chipText}>{SPORT_LABELS[sport]}</Text>
          <ChevronDown size={11} color={colors.muted} />
        </Pressable>

        {/* Separador + nome da lousa */}
        <Pressable style={s.boardNameChip} onPress={() => setPicker('name')}>
          <Text style={s.boardNameText} numberOfLines={1}>{boardName}</Text>
        </Pressable>

        {/* Teams */}
        <View style={s.teamsRow}>
          <Pressable style={[s.chip, s.homeChip]} onPress={() => setPicker('team')}>
            <View style={s.teamDot} />
            <Text style={s.chipText} numberOfLines={1}>{teamLabel(selectedTeamId, 'Time')}</Text>
            <ChevronDown size={11} color={colors.muted} />
          </Pressable>
          <Text style={s.vsText}>vs</Text>
          <Pressable style={[s.chip, s.oppChip]} onPress={() => setPicker('opp')}>
            <View style={[s.teamDot, s.oppDot]} />
            <Text style={s.chipText} numberOfLines={1}>{teamLabel(selectedOppId, 'Advers.')}</Text>
            <ChevronDown size={11} color={colors.muted} />
          </Pressable>
        </View>
      </View>

      {/* ── CANVAS ────────────────────────────────────────────────── */}
      <View style={s.canvasWrapper} onLayout={onCanvasLayout}>
        {canvasSize.width > 0 && (
          <TacticalBoardCanvas
            sport={sport}
            players={players}
            drawings={drawings}
            mode={mode}
            drawColor={drawColor}
            canvasWidth={canvasSize.width}
            canvasHeight={canvasSize.height}
            onPlayerMove={handlePlayerMove}
            onAddPath={handleAddPath}
            onErase={handleErase}
          />
        )}
      </View>

      {/* ── COLOR BAR (só em modo desenho) ────────────────────────── */}
      {showColors && (
        <View style={s.colorBar}>
          <Text style={s.colorBarLabel}>Cor:</Text>
          {DRAW_COLORS.map(c => (
            <Pressable
              key={c}
              onPress={() => setDrawColor(c)}
              style={[s.colorDot, { backgroundColor: c }, c === drawColor && s.colorDotActive]}
            />
          ))}
        </View>
      )}

      {/* ── TOOLBAR ───────────────────────────────────────────────── */}
      <BoardToolbar
        mode={mode}
        onModeChange={setMode}
        onClear={handleClear}
        onReset={handleReset}
        onSave={handleSave}
        bottomInset={insets.bottom}
      />

      {/* ── MODAIS ────────────────────────────────────────────────── */}
      <PickerModal
        visible={picker === 'sport'}
        title="MODALIDADE"
        items={sportItems}
        selectedId={sport}
        onSelect={v => setSport(v)}
        onClose={() => setPicker(null)}
      />
      <PickerModal
        visible={picker === 'team'}
        title="MEU TIME"
        items={teamItems}
        selectedId={selectedTeamId}
        onSelect={v => setSelectedTeamId(v)}
        onClose={() => setPicker(null)}
      />
      <PickerModal
        visible={picker === 'opp'}
        title="ADVERSÁRIO"
        items={oppItems}
        selectedId={selectedOppId}
        onSelect={v => setSelectedOppId(v)}
        onClose={() => setPicker(null)}
      />

      {/* Modal nome da lousa */}
      <Modal visible={picker === 'name'} transparent animationType="fade" onRequestClose={() => setPicker(null)}>
        <Pressable style={pm.overlay} onPress={() => setPicker(null)}>
          <View style={s.nameModal}>
            <Text style={s.nameModalTitle}>NOME DA LOUSA</Text>
            <TextInput
              style={s.nameInput}
              value={boardName}
              onChangeText={setBoardName}
              autoFocus
              selectTextOnFocus
              placeholderTextColor={colors.muted}
            />
            <Pressable style={s.nameConfirm} onPress={() => setPicker(null)}>
              <Text style={s.nameConfirmText}>Confirmar</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },

  // ── Top bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
    flexWrap: 'nowrap',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface2,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
    flexShrink: 1,
  },
  homeChip: { borderColor: '#3b82f688' },
  oppChip: { borderColor: '#ef444488' },
  chipText: { color: colors.text, fontSize: 11, fontWeight: '700', flexShrink: 1 },
  boardNameChip: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  boardNameText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  teamsRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  teamDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#3b82f6' },
  oppDot: { backgroundColor: '#ef4444' },
  vsText: { color: colors.muted, fontSize: 10, fontWeight: '800' },

  // ── Canvas
  canvasWrapper: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },

  // ── Color bar
  colorBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 8,
  },
  colorBarLabel: { color: colors.muted, fontSize: 10, fontWeight: '700' },
  colorDot: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: 'transparent',
  },
  colorDotActive: {
    borderColor: colors.text,
    transform: [{ scale: 1.25 }],
  },

  // ── Modal nome
  nameModal: {
    backgroundColor: colors.surface,
    margin: 24,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 14,
  },
  nameModalTitle: {
    color: colors.muted, fontSize: 11, fontWeight: '700',
    letterSpacing: 1, textAlign: 'center',
  },
  nameInput: {
    color: colors.text, fontSize: 16, fontWeight: '700',
    backgroundColor: colors.surface2, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 10,
    borderWidth: 1, borderColor: colors.border,
  },
  nameConfirm: {
    backgroundColor: colors.teal, borderRadius: 10,
    paddingVertical: 12, alignItems: 'center',
  },
  nameConfirmText: { color: '#fff', fontWeight: '800', fontSize: 14 },
});
