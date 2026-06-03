import React, { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Plus, Users } from 'lucide-react-native';
import { api } from '../api/client';
import { Screen } from '../components/Screen';
import { TextField } from '../components/TextField';
import { colors } from '../theme/colors';

const STATUS_MAP: Record<string, { label: string; color: string; bg: string }> = {
  ativo:   { label: 'Ativo',   color: colors.success, bg: colors.successDark + '44' },
  Ativo:   { label: 'Ativo',   color: colors.success, bg: colors.successDark + '44' },
  inativo: { label: 'Inativo', color: colors.danger,  bg: colors.dangerDark  + '44' },
  Inativo: { label: 'Inativo', color: colors.danger,  bg: colors.dangerDark  + '44' },
};

export function AthletesScreen({ navigation }: any) {
  const [q, setQ] = useState('');
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    try { setLoading(true); const r = await api.players(); setPlayers(r.results || r || []); } catch { } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  useFocusEffect(useCallback(() => { load(); }, []));

  const filtered = players.filter(p =>
    String(p.name || p.nome || '').toLowerCase().includes(q.toLowerCase()) ||
    String(p.cpf || '').includes(q)
  );

  return (
    <Screen refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.teal} />}>
      <View style={styles.header}>
        <View>
          <Text style={styles.h1}>Atletas</Text>
          <Text style={styles.sub}>Cadastro e vínculo de atletas</Text>
        </View>
        <Pressable style={styles.newBtn} onPress={() => navigation.navigate('CadastrarAtleta')}>
          <Plus size={15} color="#fff" />
          <Text style={styles.newBtnText}>Novo</Text>
        </Pressable>
      </View>

      <TextField
        placeholder="Buscar por nome ou CPF..."
        value={q}
        onChangeText={setQ}
        containerStyle={{ marginBottom: 16 }}
      />

      {filtered.map(p => {
        const name = p.name || p.nome || 'Atleta';
        const initials = name.split(' ').slice(0, 2).map((w: string) => w[0] || '').join('').toUpperCase();
        const statusKey = p.status || 'Ativo';
        const status = STATUS_MAP[statusKey] || { label: statusKey, color: colors.warning, bg: colors.warningDark + '44' };

        return (
          <Pressable key={p.id} onPress={() => navigation.navigate?.('DetalheAtleta', { player: p })}>
            {({ pressed }) => (
              <View style={[styles.card, pressed && styles.cardPressed]}>
                <View style={styles.cardTop}>
                  {(p.photo || p.photo_url)
                    ? <Image source={{ uri: p.photo || p.photo_url }} style={styles.avatar} />
                    : (
                      <View style={styles.avatarFallback}>
                        <Text style={styles.initials}>{initials || '?'}</Text>
                      </View>
                    )
                  }
                  <View style={styles.nameBlock}>
                    <Text style={styles.name} numberOfLines={1}>{name}</Text>
                    <Text style={styles.position}>{p.position || p.posicao || 'Posição não informada'}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: status.bg, borderColor: status.color + '88' }]}>
                    <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.grid}>
                  {[
                    { label: 'CPF',         value: p.cpf || '-' },
                    { label: 'Nascimento',  value: p.birth_date || p.data_nascimento || '-' },
                    { label: 'Município',   value: p.municipality || p.municipio || '-' },
                    { label: 'Equipe',      value: p.team_name || p.team || '-' },
                  ].map(({ label, value }) => (
                    <View key={label} style={styles.cell}>
                      <Text style={styles.cellLabel}>{label}</Text>
                      <Text style={styles.cellValue} numberOfLines={1}>{value}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </Pressable>
        );
      })}

      {!filtered.length && !loading && (
        <View style={styles.empty}>
          <Users color={colors.border} size={48} />
          <Text style={styles.emptyTitle}>{q ? 'Nenhum resultado' : 'Nenhum atleta'}</Text>
          <Text style={styles.emptyText}>{q ? `Sem resultados para "${q}"` : 'Cadastre o primeiro atleta.'}</Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  h1: { color: colors.text, fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  sub: { color: colors.muted, fontSize: 13, marginTop: 2 },
  newBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: colors.teal, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, marginTop: 4,
  },
  newBtnText: { color: '#fff', fontWeight: '800', fontSize: 13 },

  card: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 16, marginBottom: 12, overflow: 'hidden',
  },
  cardPressed: { opacity: 0.8 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },

  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.surface2, borderWidth: 2, borderColor: colors.border },
  avatarFallback: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.tealDark, alignItems: 'center', justifyContent: 'center' },
  initials: { color: '#fff', fontWeight: '900', fontSize: 18 },

  nameBlock: { flex: 1 },
  name: { color: colors.text, fontWeight: '900', fontSize: 15 },
  position: { color: colors.teal, fontWeight: '700', fontSize: 12, marginTop: 3 },

  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  statusText: { fontSize: 11, fontWeight: '800' },

  divider: { height: 1, backgroundColor: colors.border },

  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 10, gap: 8 },
  cell: { width: '47%', backgroundColor: colors.surface2, borderRadius: 10, padding: 10 },
  cellLabel: { color: colors.muted, fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 4 },
  cellValue: { color: colors.text, fontWeight: '700', fontSize: 13 },

  empty: { alignItems: 'center', paddingVertical: 48, gap: 10 },
  emptyTitle: { color: colors.textDim, fontSize: 17, fontWeight: '800' },
  emptyText: { color: colors.muted, textAlign: 'center', maxWidth: 240, lineHeight: 20 },
});
