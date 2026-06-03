import React, { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api/client';
import { Screen } from '../components/Screen';
import { TextField } from '../components/TextField';
import { colors } from '../theme/colors';

export function AthletesScreen({ navigation }: any) {
  const [q, setQ] = useState('');
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    try { setLoading(true); const r = await api.players(); setPlayers(r.results || r || []); } catch { } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  useFocusEffect(useCallback(() => { load(); }, []));
  const filtered = players.filter(p => String(p.name || p.nome || '').toLowerCase().includes(q.toLowerCase()) || String(p.cpf || '').includes(q));

  const statusColor = (status: string) => {
    if (!status || status === 'Ativo' || status === 'ativo') return colors.success;
    if (status === 'Inativo' || status === 'inativo') return colors.danger;
    return colors.warning;
  };

  return (
    <Screen refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.teal} />}>
      <Text style={styles.h1}>Atletas</Text>
      <Text style={styles.sub}>Cadastro e vínculo de atletas</Text>
      <Pressable style={styles.newBtn} onPress={() => navigation.navigate('CadastrarAtleta')}>
        <Text style={styles.newBtnText}>＋ Novo Atleta</Text>
      </Pressable>
      <TextField placeholder="Buscar atleta ou CPF..." value={q} onChangeText={setQ} />

      {filtered.map(p => {
        const name = p.name || p.nome || 'Atleta';
        const initials = name.split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase();
        const status = p.status || 'Ativo';
        return (
          <View key={p.id} style={styles.card}>
            {/* Cabeçalho do card */}
            <View style={styles.cardHeader}>
              {(p.photo || p.photo_url)
                ? <Image source={{ uri: p.photo || p.photo_url }} style={styles.avatar} />
                : <Image source={require('../img/sem-foto.png')} style={styles.avatar} />
              }
              <View style={styles.headerInfo}>
                <Text style={styles.name} numberOfLines={1}>{name}</Text>
                <Text style={styles.position}>{p.position || p.posicao || 'Posição não informada'}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: statusColor(status) + '22', borderColor: statusColor(status) }]}>
                <Text style={[styles.statusText, { color: statusColor(status) }]}>{status}</Text>
              </View>
            </View>

            {/* Divisor */}
            <View style={styles.divider} />

            {/* Informações secundárias */}
            <View style={styles.infoGrid}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>CPF</Text>
                <Text style={styles.infoValue}>{p.cpf || '-'}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Nascimento</Text>
                <Text style={styles.infoValue}>{p.birth_date || p.data_nascimento || '-'}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Município</Text>
                <Text style={styles.infoValue}>{p.municipality || p.municipio || '-'}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Equipe</Text>
                <Text style={styles.infoValue} numberOfLines={1}>{p.team_name || p.team || '-'}</Text>
              </View>
            </View>
          </View>
        );
      })}

      {!filtered.length && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Nenhum atleta encontrado.</Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { color: colors.text, fontSize: 26, fontWeight: '900' },
  sub: { color: colors.muted, marginBottom: 14 },

  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.tealDark,
    borderWidth: 2,
    borderColor: colors.border,
  },
  initials: { color: '#fff', fontWeight: '900', fontSize: 18 },
  headerInfo: { flex: 1 },
  name: { color: colors.text, fontWeight: '900', fontSize: 16 },
  position: { color: colors.teal, fontWeight: '700', fontSize: 13, marginTop: 2 },

  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  statusText: { fontSize: 11, fontWeight: '800' },

  divider: { height: 1, backgroundColor: colors.border },

  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
    gap: 8,
  },
  infoItem: {
    width: '47%',
    backgroundColor: colors.surface2,
    borderRadius: 10,
    padding: 10,
  },
  infoLabel: { color: colors.muted, fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 3 },
  infoValue: { color: colors.text, fontWeight: '700', fontSize: 13 },

  empty: { alignItems: 'center', padding: 32 },
  emptyText: { color: colors.muted, textAlign: 'center' },

  newBtn: { backgroundColor: colors.teal, borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginBottom: 14 },
  newBtnText: { color: '#fff', fontWeight: '900', fontSize: 15 },
});
