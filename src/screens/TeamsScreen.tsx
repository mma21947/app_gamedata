import React, { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ChevronRight, Plus, Shield } from 'lucide-react-native';
import { api } from '../api/client';
import { Screen } from '../components/Screen';
import { colors } from '../theme/colors';

export function TeamsScreen({ navigation }: any) {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    try { setLoading(true); const r = await api.teams(); setTeams(r.results || r || []); } catch { } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  useFocusEffect(useCallback(() => { load(); }, []));

  const sportLabel: Record<string, string> = { volei: 'Vôlei', futebol: 'Futebol', futsal: 'Futsal', basquete: 'Basquete' };
  const genderLabel: Record<string, string> = { masculino: 'Masc', feminino: 'Fem', misto: 'Misto' };
  const catLabel: Record<string, string> = { adulto: 'Adulto', sub17: 'Sub-17', sub15: 'Sub-15', sub13: 'Sub-13', master: 'Master' };

  return (
    <Screen refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.teal} />}>
      <View style={styles.header}>
        <View>
          <Text style={styles.h1}>Meu Time</Text>
          <Text style={styles.sub}>Equipes vinculadas ao clube</Text>
        </View>
        <Pressable style={styles.newBtn} onPress={() => navigation.navigate('CadastrarEquipe')}>
          <Plus size={15} color="#fff" />
          <Text style={styles.newBtnText}>Nova Equipe</Text>
        </Pressable>
      </View>

      {teams.map(team => {
        const sport = team.sport || team.modalidade || '';
        const gender = team.gender || team.genero || '';
        const cat = team.category || team.categoria || '';
        const teamColor = team.color || team.cor || colors.teal;
        return (
          <Pressable key={team.id} onPress={() => navigation.navigate('DetalheEquipe', { team })}>
            {({ pressed }) => (
              <View style={[styles.card, pressed && styles.cardPressed]}>
                <View style={[styles.shieldWrap, { backgroundColor: teamColor + '22', borderColor: teamColor + '55' }]}>
                  {team.shield_url
                    ? <Image source={{ uri: team.shield_url }} style={styles.shieldImg} resizeMode="contain" />
                    : (
                      <View style={[styles.shieldFallback, { backgroundColor: teamColor }]}>
                        <Text style={styles.shieldInitials}>{(team.logo || team.acronym || team.short_name || team.name || '?').slice(0, 3)}</Text>
                      </View>
                    )
                  }
                </View>
                <View style={styles.info}>
                  <Text style={styles.name} numberOfLines={1}>{team.name || team.nome || 'Equipe'}</Text>
                  <View style={styles.tags}>
                    {sport ? <View style={styles.tag}><Text style={styles.tagText}>{sportLabel[sport] || sport}</Text></View> : null}
                    {gender ? <View style={styles.tag}><Text style={styles.tagText}>{genderLabel[gender] || gender}</Text></View> : null}
                    {cat ? <View style={styles.tag}><Text style={styles.tagText}>{catLabel[cat] || cat}</Text></View> : null}
                  </View>
                  {(team.city || team.cidade) && <Text style={styles.city}>{team.city || team.cidade}</Text>}
                </View>
                <ChevronRight color={colors.muted} size={18} />
              </View>
            )}
          </Pressable>
        );
      })}

      {!teams.length && !loading && (
        <View style={styles.empty}>
          <Shield color={colors.border} size={48} />
          <Text style={styles.emptyTitle}>Nenhuma equipe</Text>
          <Text style={styles.emptyText}>Cadastre sua primeira equipe clicando em "Nova Equipe".</Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 },
  h1: { color: colors.text, fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  sub: { color: colors.muted, fontSize: 13, marginTop: 2 },
  newBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: colors.teal, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12,
    marginTop: 4,
  },
  newBtnText: { color: '#fff', fontWeight: '800', fontSize: 13 },

  card: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 16, padding: 14, marginBottom: 10,
  },
  cardPressed: { opacity: 0.8 },
  shieldWrap: { width: 56, height: 56, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  shieldImg: { width: 52, height: 52 },
  shieldFallback: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', borderRadius: 13 },
  shieldInitials: { color: '#fff', fontWeight: '900', fontSize: 14, letterSpacing: 0.5 },

  info: { flex: 1, gap: 5 },
  name: { color: colors.text, fontWeight: '900', fontSize: 15 },
  tags: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  tag: { backgroundColor: colors.surface2, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: colors.border },
  tagText: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  city: { color: colors.muted, fontSize: 12 },

  empty: { alignItems: 'center', paddingVertical: 48, gap: 10 },
  emptyTitle: { color: colors.textDim, fontSize: 17, fontWeight: '800' },
  emptyText: { color: colors.muted, textAlign: 'center', maxWidth: 240, lineHeight: 20 },
});
