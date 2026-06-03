import React, { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { ChevronRight, Plus, Shield } from 'lucide-react-native';
import { api } from '../api/client';

export function TeamsScreen({ navigation }: any) {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    try { setLoading(true); const r = await api.teams(); setTeams(r.results || r || []); } catch { } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  useFocusEffect(useCallback(() => { load(); }, []));

  return (
    <SafeAreaView style={s.safe}>
      {/* ━━━ HEADER ━━━ */}
      <View style={s.header}>
        <View style={s.headerAccent} />
        <View style={s.headerRow}>
          <View>
            <Text style={s.title}>Meu Time</Text>
            <Text style={s.sub}>{teams.length} equipe(s) vinculada(s)</Text>
          </View>
          <Pressable style={s.addBtn} onPress={() => navigation.navigate('CadastrarEquipe')}>
            <Plus size={15} color="#fff" />
            <Text style={s.addBtnText}>Nova Equipe</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#14b8a6" />}
      >
        {teams.map(team => {
          const tc = team.color || team.cor || '#14b8a6';
          const acronym = (team.sigla || team.acronym || team.short_name || team.name || '?').slice(0, 3).toUpperCase();
          const info = [team.sport || team.modalidade, team.gender || team.genero, team.category || team.categoria, team.city || team.cidade].filter(Boolean).join(' • ');

          return (
            <Pressable key={team.id} onPress={() => navigation.navigate('DetalheEquipe', { team })}>
              {({ pressed }) => (
                <View style={[s.card, pressed && { opacity: 0.82 }]}>
                  <View style={[s.colorStripe, { backgroundColor: tc }]} />
                  <View style={[s.shield, { backgroundColor: tc + '22', borderColor: tc + '55' }]}>
                    {team.shield_url
                      ? <Image source={{ uri: team.shield_url }} style={s.shieldImg} resizeMode="contain" />
                      : <Text style={[s.acronym, { color: tc }]}>{acronym}</Text>
                    }
                  </View>
                  <View style={s.cardInfo}>
                    <Text style={s.teamName} numberOfLines={1}>{team.name || team.nome || 'Equipe'}</Text>
                    {info ? <Text style={s.teamMeta} numberOfLines={1}>{info}</Text> : null}
                  </View>
                  <ChevronRight color="#7a94b4" size={18} />
                </View>
              )}
            </Pressable>
          );
        })}

        {!teams.length && !loading && (
          <View style={s.empty}>
            <Shield color="#243348" size={60} />
            <Text style={s.emptyTitle}>Nenhuma equipe</Text>
            <Text style={s.emptyText}>Toque em "Nova Equipe" para começar.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#060e1a' },

  header: { backgroundColor: '#0d1a2b', borderBottomWidth: 1, borderBottomColor: '#243348', overflow: 'hidden' },
  headerAccent: { height: 4, backgroundColor: '#14b8a6' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14 },
  title: { color: '#eef4ff', fontSize: 22, fontWeight: '900' },
  sub: { color: '#7a94b4', fontSize: 13, marginTop: 2 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#14b8a6', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  addBtnText: { color: '#fff', fontWeight: '800', fontSize: 13 },

  scroll: { padding: 14, paddingBottom: 40 },

  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0d1a2b', borderWidth: 1, borderColor: '#243348', borderRadius: 16, marginBottom: 10, overflow: 'hidden', paddingRight: 14, paddingVertical: 14 },
  colorStripe: { width: 5, alignSelf: 'stretch', marginRight: 12 },
  shield: { width: 52, height: 52, borderRadius: 13, borderWidth: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginRight: 14 },
  shieldImg: { width: 48, height: 48 },
  acronym: { fontWeight: '900', fontSize: 13 },
  cardInfo: { flex: 1, gap: 5 },
  teamName: { color: '#eef4ff', fontWeight: '900', fontSize: 15 },
  teamMeta: { color: '#7a94b4', fontSize: 12 },

  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyTitle: { color: '#c8d8f0', fontSize: 18, fontWeight: '800' },
  emptyText: { color: '#7a94b4', textAlign: 'center', maxWidth: 240, lineHeight: 22 },
});
